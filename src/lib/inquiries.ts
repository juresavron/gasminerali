import { createClient } from '@supabase/supabase-js'
import { resolveMarketFromUrl } from '../tenants'
import { resolveServerSupabaseConfig } from '../integrations/supabase/config'
import { isInquiryEmail } from './inquiry-email'

export { isInquiryEmail } from './inquiry-email'

export type InquiryInput = {
  role: 'sell' | 'buy'
  company: string
  contactName: string
  email: string
  country: string
  material: 'flakes' | 'regrind' | 'preforms'
  quantityTonnes: number
  frequency: 'one-off' | 'recurring' | 'to-confirm'
  location: string
  timing: string
  color: string
  application: string
  notes: string
  language: string
}

const countries = ['SI', 'IT', 'HU', 'HR', 'CZ', 'SK', 'RS', 'AT', 'DE', 'other']
const languages = ['sl', 'en', 'it', 'hu', 'hr', 'cs', 'sk', 'sr', 'de']
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function validateInquiryPayload(value: unknown): InquiryInput | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const input = value as Record<string, unknown>
  const text = (key: string, max: number, optional = false) => {
    const raw = input[key]
    if (optional && (raw === undefined || raw === null)) return ''
    if (typeof raw !== 'string') return null
    if (raw.includes('\0')) return null
    const trimmed = raw.trim()
    return trimmed.length <= max && (optional || trimmed.length > 0) ? trimmed : null
  }
  const role = text('role', 4)
  const company = text('company', 200)
  const contactName = text('contactName', 160)
  const email = text('email', 254)?.toLowerCase()
  const country = text('country', 5)
  const material = text('material', 10)
  const color = text('color', 100)
  const application = text('application', 30)
  const notes = text('notes', 4000, true)
  const language = text('language', 2)
  // Older clients supplied a monthly amount; never let that legacy field
  // override a present (even invalid) canonical quantity.
  const hasQuantity = Object.hasOwn(input, 'quantityTonnes')
  const quantityTonnes = hasQuantity ? input.quantityTonnes : input.monthlyTonnes
  const frequency = input.frequency === undefined
    ? (hasQuantity ? 'to-confirm' : 'recurring')
    : text('frequency', 10)
  const location = text('location', 200, true)
  const timing = text('timing', 200, true)
  if (
    (role !== 'sell' && role !== 'buy') || !company || !contactName ||
    !email || !isInquiryEmail(email) ||
    !country || !countries.includes(country) ||
    (material !== 'flakes' && material !== 'regrind' && material !== 'preforms') ||
    (material === 'preforms' && role !== 'sell') ||
    typeof quantityTonnes !== 'number' || !Number.isFinite(quantityTonnes) || quantityTonnes <= 0 || quantityTonnes > 1_000_000 ||
    (frequency !== 'one-off' && frequency !== 'recurring' && frequency !== 'to-confirm') ||
    location === null || timing === null ||
    !color || !application ||
    !(role === 'buy' ? ['strapping', 'film', 'other'] : ['bottler', 'preform-manufacturer', 'processor', 'other']).includes(application) ||
    notes === null || !language || !languages.includes(language)
  ) return null
  return { role, company, contactName, email, country, material, quantityTonnes, frequency, location, timing, color, application, notes, language }
}

const json = (body: unknown, status: number) => Response.json(body, {
  status,
  headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
})

/** Same-origin intake; the database repeats validation and enforces RLS. */
export async function handleInquiryRequest(request: Request): Promise<Response> {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST', 'Cache-Control': 'no-store' } })
  const requestUrl = new URL(request.url)
  const origin = request.headers.get('origin')
  if (origin && origin !== requestUrl.origin) return json({ error: 'invalid_origin' }, 403)
  if (request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') return json({ error: 'invalid_content_type' }, 415)
  const market = resolveMarketFromUrl(requestUrl)
  if (!market) return json({ error: 'unknown_market' }, 404)
  const requestId = request.headers.get('idempotency-key')
  if (requestId !== null && !uuidPattern.test(requestId)) return json({ error: 'invalid_idempotency_key' }, 400)
  const declaredLength = Number(request.headers.get('content-length') ?? 0)
  if (declaredLength > 32_768) return json({ error: 'payload_too_large' }, 413)
  let raw: string
  try {
    if (!request.body) return json({ error: 'invalid_inquiry' }, 400)
    const reader = request.body.getReader()
    const chunks: Uint8Array[] = []
    let bytes = 0
    try {
      for (;;) {
        const chunk = await reader.read()
        if (chunk.done) break
        bytes += chunk.value.byteLength
        if (bytes > 32_768) {
          await reader.cancel()
          return json({ error: 'payload_too_large' }, 413)
        }
        chunks.push(chunk.value)
      }
    } finally { reader.releaseLock() }
    const combined = new Uint8Array(bytes)
    let offset = 0
    for (const chunk of chunks) { combined.set(chunk, offset); offset += chunk.length }
    raw = new TextDecoder('utf-8', { fatal: true }).decode(combined)
  } catch { return json({ error: 'invalid_inquiry' }, 400) }
  let payload: InquiryInput | null
  try { payload = validateInquiryPayload(JSON.parse(raw)) } catch { return json({ error: 'invalid_inquiry' }, 400) }
  if (!payload) return json({ error: 'invalid_inquiry' }, 400)
  const config = resolveServerSupabaseConfig(
    { url: process.env.SUPABASE_URL, key: process.env.SUPABASE_PUBLISHABLE_KEY },
    { url: import.meta.env.VITE_SUPABASE_URL, key: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
  )
  if (!config) return json({ error: 'intake_unavailable' }, 503)
  try {
    const supabase = createClient(config.url, config.key, { auth: { persistSession: false, autoRefreshToken: false } })
    const { data, error } = await supabase.rpc('submit_pet_inquiry', {
      _site_id: market.id, _payload: payload, _request_id: requestId?.toLowerCase() ?? null,
    }).abortSignal(AbortSignal.timeout(10_000))
    if (error) {
      if (error.message.includes('rate_limited')) return json({ error: 'rate_limited' }, 429)
      if (error.message.includes('idempotency_conflict')) return json({ error: 'idempotency_conflict' }, 409)
      if (['23514', '23502', '22P02', '22023'].includes(error.code)) return json({ error: 'invalid_inquiry' }, 400)
      return json({ error: 'intake_unavailable' }, 503)
    }
    if (typeof data !== 'string' || !uuidPattern.test(data)) return json({ error: 'intake_unavailable' }, 503)
    return json({ id: data }, 201)
  } catch { return json({ error: 'intake_unavailable' }, 503) }
}
