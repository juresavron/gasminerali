import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const backend = vi.hoisted(() => ({
  createClient: vi.fn(),
  rpc: vi.fn(),
  abortSignal: vi.fn(),
}))
vi.mock('@supabase/supabase-js', () => ({ createClient: backend.createClient }))

const receipt = 'e58780e0-9124-4090-b14c-a6575f0c01ae'
const requestId = 'ac5a06d8-4910-44e3-a943-a7d660e8a917'
const payload = {
  role: 'sell', company: '  Test PET  ', contactName: 'Test Contact', email: 'TEST+PET@example.invalid',
  country: 'IT', material: 'flakes', quantityTonnes: 12.5, frequency: 'one-off',
  location: ' Trieste ', timing: 'Next week', color: 'clear', application: 'bottler',
  notes: 'Lot notes\nSecond line', language: 'it',
}

const post = (body: unknown = payload, options: { url?: string; headers?: Record<string, string> } = {}) => new Request(
  options.url ?? 'https://italy.example/api/inquiries',
  { method: 'POST', headers: { 'content-type': 'application/json', ...options.headers }, body: JSON.stringify(body) },
)

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('VITE_MARKET_DOMAINS', '{"it":"italy.example","de":"germany.example"}')
  vi.stubEnv('VITE_SUPABASE_URL', 'https://project.example')
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_public_key')
  vi.stubEnv('SUPABASE_URL', '')
  vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', '')
  backend.createClient.mockReset().mockReturnValue({ rpc: backend.rpc })
  backend.rpc.mockReset().mockReturnValue({ abortSignal: backend.abortSignal })
  backend.abortSignal.mockReset().mockResolvedValue({ data: receipt, error: null })
})
afterEach(() => vi.unstubAllEnvs())

describe('inquiry validation', () => {
  it('normalizes canonical data and preserves the legacy recurring default', async () => {
    const { validateInquiryPayload } = await import('./inquiries')
    expect(validateInquiryPayload(payload)).toMatchObject({ company: 'Test PET', email: 'test+pet@example.invalid', quantityTonnes: 12.5, frequency: 'one-off', location: 'Trieste' })
    const { quantityTonnes: _quantity, frequency: _frequency, ...legacy } = payload
    expect(validateInquiryPayload({ ...legacy, monthlyTonnes: 20 })).toMatchObject({ quantityTonnes: 20, frequency: 'recurring' })
    expect(validateInquiryPayload({ ...legacy, quantityTonnes: 8 })).toMatchObject({ quantityTonnes: 8, frequency: 'to-confirm' })
  })

  it('accepts intact preforms only when a supplier offers them to Gas Minerali', async () => {
    const { validateInquiryPayload } = await import('./inquiries')
    expect(validateInquiryPayload({ ...payload, material: 'preforms', application: 'preform-manufacturer' }))
      .toMatchObject({ role: 'sell', material: 'preforms' })
    expect(validateInquiryPayload({ ...payload, role: 'buy', material: 'preforms', application: 'strapping' })).toBeNull()
    for (const material of ['flakes', 'regrind']) {
      expect(validateInquiryPayload({ ...payload, role: 'buy', material, application: 'film' }))
        .toMatchObject({ role: 'buy', material })
    }
  })

  it('rejects unsupported materials, JSON coercions, impossible quantities, injected addresses and controls', async () => {
    const { validateInquiryPayload, isInquiryEmail } = await import('./inquiries')
    for (const invalid of [
      { company: 12 }, { company: {} }, { company: '\t\n\u00a0' }, { contactName: [] },
      { notes: true }, { location: {} }, { timing: [] }, { material: 'unsupported' },
      { quantityTonnes: '12' }, { quantityTonnes: null, monthlyTonnes: 20 },
      { quantityTonnes: 0 }, { quantityTonnes: -1 }, { quantityTonnes: Number.POSITIVE_INFINITY },
      { frequency: 'daily' }, { frequency: null }, { notes: 'bad\0value' },
      { email: 'victim@example.invalid?bcc=attacker%40evil.invalid' },
      { email: 'first..last@example.invalid' }, { email: 'name@-bad.example' },
      { email: `${'x'.repeat(65)}@example.invalid` },
    ]) expect(validateInquiryPayload({ ...payload, ...invalid }), JSON.stringify(invalid)).toBeNull()
    expect(isInquiryEmail("o'connor+lot@sub-domain.example.invalid")).toBe(true)
    expect(isInquiryEmail('valid?local@example.invalid')).toBe(true)
  })
})

describe('public inquiry API', () => {
  it('persists supplier preform offers and rejects preform purchase requests before database work', async () => {
    const { handleInquiryRequest } = await import('./inquiries')
    const response = await handleInquiryRequest(post({ ...payload, material: 'preforms', application: 'preform-manufacturer' }))
    expect(response.status).toBe(201)
    expect(backend.rpc).toHaveBeenCalledWith('submit_pet_inquiry', expect.objectContaining({
      _payload: expect.objectContaining({ role: 'sell', material: 'preforms' }),
    }))
    backend.rpc.mockClear()
    const rejected = await handleInquiryRequest(post({ ...payload, role: 'buy', material: 'preforms', application: 'strapping' }))
    expect(rejected.status).toBe(400)
    expect(backend.rpc).not.toHaveBeenCalled()
  })

  it('binds to the production hostname, ignores caller tenant fields and returns only the receipt', async () => {
    const { handleInquiryRequest } = await import('./inquiries')
    const response = await handleInquiryRequest(post({ ...payload, site_id: 'de' }, {
      url: 'https://italy.example/api/inquiries?market=de',
      headers: { Origin: 'https://italy.example', 'Idempotency-Key': requestId.toUpperCase() },
    }))
    expect(response.status).toBe(201)
    expect(await response.json()).toEqual({ id: receipt })
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(backend.rpc).toHaveBeenCalledWith('submit_pet_inquiry', {
      _site_id: 'it', _request_id: requestId,
      _payload: expect.objectContaining({ company: 'Test PET', email: 'test+pet@example.invalid', material: 'flakes' }),
    })
    expect(backend.rpc.mock.calls[0][1]._payload).not.toHaveProperty('site_id')
    expect(backend.abortSignal).toHaveBeenCalledWith(expect.any(AbortSignal))
  })

  it('allows a market query override only on a recognized development host', async () => {
    const { handleInquiryRequest } = await import('./inquiries')
    expect((await handleInquiryRequest(post(payload, { url: 'http://localhost:3000/api/inquiries?market=de' }))).status).toBe(201)
    expect(backend.rpc.mock.calls[0][1]._site_id).toBe('de')
    backend.rpc.mockClear()
    expect((await handleInquiryRequest(post(payload, { url: 'https://unknown.example/api/inquiries?market=it' }))).status).toBe(404)
    expect(backend.rpc).not.toHaveBeenCalled()
  })

  it('rejects cross-origin requests, wrong methods and non-JSON media types before persistence', async () => {
    const { handleInquiryRequest } = await import('./inquiries')
    expect((await handleInquiryRequest(post(payload, { headers: { Origin: 'https://untrusted.example' } }))).status).toBe(403)
    expect((await handleInquiryRequest(post(payload, { headers: { Origin: 'null' } }))).status).toBe(403)
    expect((await handleInquiryRequest(new Request('https://italy.example/api/inquiries'))).status).toBe(405)
    for (const type of ['application/jsonp', 'application/json-anything', 'text/plain']) {
      expect((await handleInquiryRequest(post(payload, { headers: { 'content-type': type } }))).status).toBe(415)
    }
    expect(backend.rpc).not.toHaveBeenCalled()
    expect((await handleInquiryRequest(post(payload, { headers: { 'content-type': 'Application/JSON; charset=utf-8' } }))).status).toBe(201)
  })

  it('rejects invalid idempotency keys and malformed JSON or UTF-8 without database work', async () => {
    const { handleInquiryRequest } = await import('./inquiries')
    for (const key of ['', 'not-a-uuid', `${requestId},${requestId}`]) {
      expect((await handleInquiryRequest(post(payload, { headers: { 'Idempotency-Key': key } }))).status).toBe(400)
    }
    for (const body of ['{bad', new Uint8Array([0xc3, 0x28])]) {
      const response = await handleInquiryRequest(new Request('https://italy.example/api/inquiries', { method: 'POST', headers: { 'content-type': 'application/json' }, body }))
      expect(response.status).toBe(400)
    }
    expect(backend.rpc).not.toHaveBeenCalled()
  })

  it('bounds actual chunked bytes even when Content-Length is absent', async () => {
    const { handleInquiryRequest } = await import('./inquiries')
    let cancelled = false
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(16_384))
        controller.enqueue(new Uint8Array(16_384))
        controller.enqueue(new Uint8Array(1))
      },
      cancel() { cancelled = true },
    })
    const request = new Request('https://italy.example/api/inquiries', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: stream, duplex: 'half',
    } as RequestInit & { duplex: 'half' })
    const response = await handleInquiryRequest(request)
    expect(response.status).toBe(413)
    expect(cancelled).toBe(true)
    expect(stream.locked).toBe(false)
    expect(backend.rpc).not.toHaveBeenCalled()
  })

  it('fails closed for missing or mismatched project configuration', async () => {
    const { handleInquiryRequest } = await import('./inquiries')
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '')
    expect((await handleInquiryRequest(post())).status).toBe(503)
    vi.stubEnv('VITE_SUPABASE_URL', 'https://browser.example')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_public_key')
    vi.stubEnv('SUPABASE_URL', 'https://different.example')
    vi.stubEnv('SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_other_public_key')
    expect((await handleInquiryRequest(post())).status).toBe(503)
    expect(backend.createClient).not.toHaveBeenCalled()
  })

  it('maps database outcomes without exposing details or treating malformed receipts as saved', async () => {
    const { handleInquiryRequest } = await import('./inquiries')
    for (const [error, status] of [
      [{ code: 'P0001', message: 'rate_limited: private diagnostic' }, 429],
      [{ code: 'P0001', message: 'idempotency_conflict: private diagnostic' }, 409],
      [{ code: '23514', message: 'Private contact row contents' }, 400],
      [{ code: '42501', message: 'Private infrastructure details' }, 503],
    ] as const) {
      backend.abortSignal.mockResolvedValueOnce({ data: null, error })
      const response = await handleInquiryRequest(post())
      expect(response.status).toBe(status)
      expect(await response.text()).not.toMatch(/private|contact|infrastructure/i)
    }
    backend.abortSignal.mockResolvedValueOnce({ data: '-'.repeat(36), error: null })
    expect((await handleInquiryRequest(post())).status).toBe(503)
    backend.abortSignal.mockRejectedValueOnce(new Error('Private network diagnostic'))
    const failed = await handleInquiryRequest(post())
    expect(failed.status).toBe(503)
    expect(await failed.json()).toEqual({ error: 'intake_unavailable' })
  })
})
