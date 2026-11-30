import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const runtime = vi.hoisted(() => ({ dispatch: vi.fn(), businessComplete: false }))
vi.mock('@tanstack/react-start/server-entry', () => ({ default: { fetch: runtime.dispatch } }))
vi.mock('./lib/business', () => ({ getBusinessProfile: () => ({}), isBusinessProfileComplete: () => runtime.businessComplete }))

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('DEV', false)
  vi.stubEnv('VITE_MARKET_DOMAINS', '{"it":"italy.example"}')
  vi.stubEnv('VITE_SUPABASE_URL', 'https://project.example')
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_public_key')
  runtime.businessComplete = false
  runtime.dispatch.mockReset().mockImplementation(() => new Response('<h1>Safe SSR</h1>', { headers: { 'content-type': 'text/html' } }))
})
afterEach(() => vi.unstubAllEnvs())

describe('Worker dispatch boundary', () => {
  it('uses edge country instead of injected headers and excludes verified bots', async () => {
    const { default: server } = await import('./server'); runtime.businessComplete = true;
    const request = new Request('https://italy.example/api/analytics', {method:'POST',headers:{'x-gas-country':'US'},body:'{}'});
    Object.defineProperty(request,'cf',{value:{country:'SI'}});
    await server.fetch(request);expect(runtime.dispatch.mock.calls[0][0].headers.get('x-gas-country')).toBe('SI');
    runtime.dispatch.mockClear();
    const bot = new Request('https://italy.example/api/analytics',{method:'POST',body:'{}'});
    Object.defineProperty(bot,'cf',{value:{country:'US',botManagement:{verifiedBot:true,score:1}}});
    const response=await server.fetch(bot);expect(await response.json()).toEqual({accepted:false});expect(runtime.dispatch).not.toHaveBeenCalled();
  });
  it('consumes oversized bodies before rejecting encoded paths, unused verbs or unknown hosts', async () => {
    const { default: server } = await import('./server')
    for (const [url, method] of [
      ['https://italy.example/%61pi/inquiries', 'POST'],
      ['https://italy.example/', 'DELETE'],
      ['https://unknown.example/', 'POST'],
    ]) {
      let cancelled = false
      const body = new ReadableStream<Uint8Array>({ start(controller) { controller.enqueue(new Uint8Array(33_000)) }, cancel() { cancelled = true } })
      const request = new Request(url, { method, body, duplex: 'half' } as RequestInit & { duplex: 'half' })
      const response = await server.fetch(request)
      expect(response.status).toBe(413)
      expect(cancelled).toBe(true)
      expect(response.headers.get('cache-control')).toBe('private, no-store')
      expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow')
    }
    expect(runtime.dispatch).not.toHaveBeenCalled()
    expect((await server.fetch(new Request('https://italy.example/'))).status).toBe(200)
  })

  it('sets fresh trusted nonces for SSR and applies a matching strict CSP', async () => {
    const { default: server } = await import('./server')
    const first = await server.fetch(new Request('https://italy.example/', { headers: { 'x-gas-csp-nonce': 'attacker' } }))
    const firstNonce = runtime.dispatch.mock.calls[0][0].headers.get('x-gas-csp-nonce')
    expect(firstNonce).not.toBe('attacker')
    expect(firstNonce).toMatch(/^[A-Za-z0-9+/]{24}$/)
    expect(first.headers.get('content-security-policy')).toContain(`'nonce-${firstNonce}'`)
    expect(first.headers.get('cache-control')).toBe('private, no-store')
    await server.fetch(new Request('https://italy.example/'))
    expect(runtime.dispatch.mock.calls[1][0].headers.get('x-gas-csp-nonce')).not.toBe(firstNonce)
  })

  it('returns canonical redirects and method errors without invoking Start', async () => {
    const { default: server } = await import('./server')
    const canonical = await server.fetch(new Request('http://www.italy.example/sell-pet/?market=de'))
    expect(canonical.status).toBe(308)
    expect(canonical.headers.get('location')).toBe('https://italy.example/vendere-pet')
    const method = await server.fetch(new Request('https://italy.example/api/inquiries', { method: 'OPTIONS' }))
    expect(method.status).toBe(405)
    expect(method.headers.get('allow')).toBe('POST')
    expect(runtime.dispatch).not.toHaveBeenCalled()
  })

  it('does not accept production intake until controller details are complete and HTTPS is used', async () => {
    const { default: server } = await import('./server')
    const post = (url: string) => new Request(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
    const incomplete = await server.fetch(post('https://italy.example/api/inquiries'))
    expect(incomplete.status).toBe(503)
    expect(await incomplete.json()).toEqual({ error: 'intake_unavailable' })
    expect(runtime.dispatch).not.toHaveBeenCalled()
    runtime.businessComplete = true
    expect((await server.fetch(post('http://italy.example/api/inquiries'))).status).toBe(403)
    expect((await server.fetch(post('https://italy.example/api/inquiries'))).status).toBe(200)
    expect(await runtime.dispatch.mock.calls[0][0].text()).toBe('{}')
  })

  it('replaces unexpected framework diagnostics with localized safe errors', async () => {
    const { default: server } = await import('./server')
    runtime.dispatch.mockRejectedValueOnce(new Error('PRIVATE INFRASTRUCTURE DETAILS'))
    const result = await server.fetch(new Request('https://italy.example/vendere-pet'))
    expect(result.status).toBe(500)
    expect(await result.text()).toContain('Impossibile caricare la pagina.')
    expect(result.headers.get('content-language')).toBe('it-IT')
    runtime.dispatch.mockResolvedValueOnce(new Response('PRIVATE FRAMEWORK STACK', { status: 500 }))
    const privateFailure = await server.fetch(new Request('https://italy.example/admin'))
    expect(await privateFailure.text()).not.toContain('PRIVATE')
  })
})
