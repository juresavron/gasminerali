import { internalPath, isDevelopmentHost, localizedPath, PUBLIC_ROUTES, type Market } from '../tenants'
import { getSystemCopy } from './system-copy'

export const REQUEST_BODY_LIMIT = 32_768
export const CSP_NONCE_HEADER = 'x-gas-csp-nonce'

export function policyError(error: string, status: number, headers: HeadersInit = {}): Response {
  return Response.json({ error }, { status, headers })
}

/** Always inspect actual bytes before rejecting a request or entering Start. */
export async function consumeBoundedBody(request: Request): Promise<Uint8Array<ArrayBuffer> | null | Response> {
  if (!request.body) return null
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let length = 0
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      length += value.byteLength
      if (length > REQUEST_BODY_LIMIT) {
        try { await reader.cancel() } catch { /* Transport may already be closed. */ }
        return policyError('payload_too_large', 413)
      }
      chunks.push(value)
    }
  } catch {
    return policyError('invalid_request', 400)
  } finally { reader.releaseLock() }
  const body = new Uint8Array(length)
  let offset = 0
  for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.length }
  return body
}

/** Reconstruct only after unsupported verbs were rejected and bodies consumed. */
export function trustedRequest(request: Request, body: Uint8Array<ArrayBuffer> | null, nonce?: string): Request {
  const headers = new Headers(request.headers)
  headers.delete(CSP_NONCE_HEADER)
  headers.delete('content-length')
  headers.delete('transfer-encoding')
  if (nonce) headers.set(CSP_NONCE_HEADER, nonce)
  const isRead = request.method === 'GET' || request.method === 'HEAD'
  if (!isRead && body !== null) headers.set('content-length', String(body.byteLength))
  return new Request(request.url, {
    method: request.method, headers, signal: request.signal, redirect: request.redirect,
    body: isRead ? undefined : body,
  })
}

export function freshCspNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(18))
  return btoa(String.fromCharCode(...bytes))
}

function decodedPath(path: string): string | null {
  try { return decodeURIComponent(path) } catch { return null }
}

export function rejectUnusedMethod(url: URL, method: string): Response | null {
  const decoded = decodedPath(url.pathname)
  if (decoded === null) return policyError('not_found', 404)
  if (['/api/inquiries', '/api/newsletter/subscribe', '/api/newsletter/unsubscribe', '/api/analytics'].includes(url.pathname)) {
    return method === 'POST' ? null : policyError('method_not_allowed', 405, { Allow: 'POST' })
  }
  // Do not let decoded aliases, trailing slashes or unknown APIs reach Start.
  if (decoded === '/api' || decoded.startsWith('/api/')) return policyError('not_found', 404)
  return method === 'GET' || method === 'HEAD' ? null
    : policyError('method_not_allowed', 405, { Allow: 'GET, HEAD' })
}

export function isConfiguredProductionHost(url: URL, market: Market | null): boolean {
  if (!market?.domain || isDevelopmentHost(url.hostname)) return false
  const host = url.hostname.toLowerCase().replace(/\.$/, '')
  return host === market.domain || host === `www.${market.domain}`
}

export function canonicalBrochureUrl(url: URL, market: Market, method: string): URL | null {
  if ((method !== 'GET' && method !== 'HEAD') || !isConfiguredProductionHost(url, market)) return null
  let pathname: string
  try { pathname = decodeURI(url.pathname) } catch { return null }
  const clean = pathname.replace(/\/+$/, '') || '/'
  const internal = internalPath(market, clean)
  const auxiliary = ['/admin', '/privacy', '/photo-credits', '/unsubscribe', '/robots.txt', '/sitemap.xml'].includes(clean)
  if (!auxiliary && !PUBLIC_ROUTES.includes(internal as typeof PUBLIC_ROUTES[number])) return null
  const target = new URL(url)
  target.protocol = 'https:'
  target.hostname = market.domain!
  target.port = ''
  target.pathname = auxiliary ? clean : localizedPath(market, internal)
  target.searchParams.delete('market')
  return target.href === url.href ? null : target
}

function privateOrUtilityPath(path: string): boolean {
  const decoded = decodedPath(path) ?? path
  return decoded === '/admin' || decoded.startsWith('/admin/')
    || decoded === '/api' || decoded.startsWith('/api/')
    || decoded === '/privacy' || decoded === '/photo-credits' || decoded === '/unsubscribe'
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]!)

export function safeFailureResponse(request: Request, market: Market | null): Response {
  const url = new URL(request.url)
  const path = decodedPath(url.pathname) ?? url.pathname
  if (path === '/api' || path.startsWith('/api/')) return policyError('internal_error', 500)
  const copy = getSystemCopy(market?.language ?? 'en')
  const home = market ? localizedPath(market, '/') + (isDevelopmentHost(url.hostname) ? `?market=${market.id}` : '') : '/'
  const html = `<!doctype html><html lang="${escapeHtml(market?.locale ?? 'en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${escapeHtml(copy.failed)} | Gas Minerali</title><style>body{margin:0;background:#f6f9fb;color:#152b3a;font-family:system-ui,sans-serif}main{max-width:560px;margin:14vh auto;padding:32px}h1{font-size:clamp(28px,5vw,40px);line-height:1.2}p{line-height:1.8}a{display:inline-block;margin-top:16px;padding:14px 22px;border-radius:999px;background:#0077ad;color:white;text-decoration:none}a:focus-visible{outline:3px solid #005782;outline-offset:4px}</style></head><body><main id="main"><span>GAS MINERALI</span><h1>${escapeHtml(copy.failed)}</h1><p>${escapeHtml(copy.failedDescription)}</p><a href="${escapeHtml(home)}">${escapeHtml(copy.home)}</a></main></body></html>`
  return new Response(html, { status: 500, headers: { 'content-type': 'text/html; charset=utf-8' } })
}

export type HttpPolicyContext = {
  request: Request
  market: Market | null
  development: boolean
  nonce?: string
  supabaseOrigin?: string
}

export function withHttpPolicy(response: Response, context: HttpPolicyContext): Response {
  const { request, market, development, nonce, supabaseOrigin } = context
  const url = new URL(request.url)
  const productionHost = isConfiguredProductionHost(url, market)
  const headers = new Headers(response.headers)
  headers.set('x-content-type-options', 'nosniff')
  headers.set('referrer-policy', url.pathname === '/unsubscribe' ? 'no-referrer' : 'strict-origin-when-cross-origin')
  headers.set('x-frame-options', 'SAMEORIGIN')
  headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()')
  headers.set('content-security-policy', development
    ? "frame-ancestors 'self'; object-src 'none'; base-uri 'self'"
    : [
      "default-src 'self'", "base-uri 'self'", "object-src 'none'", "frame-ancestors 'self'",
      "form-action 'self'", `script-src 'self'${nonce ? ` 'nonce-${nonce}'` : ''}`, "script-src-attr 'none'",
      "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self' data:",
      `connect-src 'self'${supabaseOrigin ? ` ${supabaseOrigin}` : ''}`,
    ].join('; '))
  if (productionHost && url.protocol === 'https:') headers.set('strict-transport-security', 'max-age=31536000')
  else headers.delete('strict-transport-security')
  const error = response.status >= 400
  const privatePath = privateOrUtilityPath(url.pathname)
  const html = /^text\/html(?:;|$)/i.test(headers.get('content-type') ?? '')
  if (html) {
    headers.set('content-language', market?.locale ?? 'en')
    headers.delete('etag')
    headers.delete('last-modified')
  }
  if (error || privatePath || !productionHost) headers.set('x-robots-tag', 'noindex, nofollow')
  if (error || privatePath || !productionHost || html || (response.status >= 300 && response.status < 400)) {
    headers.set('cache-control', 'private, no-store')
    headers.delete('cdn-cache-control')
    headers.delete('cloudflare-cdn-cache-control')
  }
  const bodyless = request.method === 'HEAD' || [204, 205, 304].includes(response.status)
  return new Response(bodyless ? null : response.body, { status: response.status, statusText: response.statusText, headers })
}
