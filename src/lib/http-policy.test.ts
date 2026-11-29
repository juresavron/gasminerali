import { describe, expect, it } from 'vitest'
import type { Market } from '../tenants'
import {
  canonicalBrochureUrl, consumeBoundedBody, CSP_NONCE_HEADER, freshCspNonce,
  isConfiguredProductionHost, rejectUnusedMethod, safeFailureResponse, trustedRequest, withHttpPolicy,
} from './http-policy'

const market: Market = { id: 'it', country: 'Italy', language: 'it', locale: 'it-IT', domain: 'italy.example', flag: 'IT' }

describe('HTTP request policy', () => {
  it('accepts only the exact intake POST and read-only brochure methods', () => {
    expect(rejectUnusedMethod(new URL('https://italy.example/api/inquiries'), 'POST')).toBeNull()
    expect(rejectUnusedMethod(new URL('https://italy.example/'), 'GET')).toBeNull()
    expect(rejectUnusedMethod(new URL('https://italy.example/'), 'HEAD')).toBeNull()
    for (const path of ['/api/unknown', '/api/inquiries/', '/%61pi/inquiries', '/api/%69nquiries', '/api%2Finquiries']) {
      expect(rejectUnusedMethod(new URL(`https://italy.example${path}`), 'POST')?.status).toBe(404)
    }
    const wrongApiMethod = rejectUnusedMethod(new URL('https://italy.example/api/inquiries'), 'GET')!
    expect(wrongApiMethod.status).toBe(405)
    expect(wrongApiMethod.headers.get('allow')).toBe('POST')
    const wrongPageMethod = rejectUnusedMethod(new URL('https://italy.example/'), 'TRACE')!
    expect(wrongPageMethod.status).toBe(405)
    expect(wrongPageMethod.headers.get('allow')).toBe('GET, HEAD')
  })

  it('consumes actual bytes instead of trusting an oversized Content-Length shortcut', async () => {
    const request = new Request('https://italy.example/api/inquiries', {
      method: 'POST', headers: { 'content-length': '90000' }, body: '{}',
    })
    const body = await consumeBoundedBody(request)
    expect(body).toBeInstanceOf(Uint8Array)
    expect(new TextDecoder().decode(body as Uint8Array)).toBe('{}')
    expect(request.bodyUsed).toBe(true)
    expect(request.body?.locked).toBe(false)
    const prepared = trustedRequest(request, body as Uint8Array<ArrayBuffer>, 'trustednonce')
    expect(prepared.headers.get('content-length')).toBe('2')
    expect(await prepared.text()).toBe('{}')
  })

  it('cancels oversized chunked bodies before dispatch and releases the reader', async () => {
    let cancelled = false
    const stream = new ReadableStream<Uint8Array>({
      start(controller) { controller.enqueue(new Uint8Array(20_000)); controller.enqueue(new Uint8Array(20_000)) },
      cancel() { cancelled = true },
    })
    const request = new Request('https://unknown.example/%61pi/inquiries', {
      method: 'DELETE', body: stream, duplex: 'half',
    } as RequestInit & { duplex: 'half' })
    const result = await consumeBoundedBody(request)
    expect(result).toBeInstanceOf(Response)
    expect((result as Response).status).toBe(413)
    expect(cancelled).toBe(true)
    expect(stream.locked).toBe(false)
  })

  it('overrides caller nonce headers and safely discards read-method bodies', () => {
    const request = new Request('https://italy.example/', { headers: { [CSP_NONCE_HEADER]: 'attacker' } })
    expect(trustedRequest(request, null, 'generatednonce').headers.get(CSP_NONCE_HEADER)).toBe('generatednonce')
    expect(trustedRequest(request, null).headers.has(CSP_NONCE_HEADER)).toBe(false)
    expect(trustedRequest(request, new Uint8Array([1, 2]), 'generatednonce').body).toBeNull()
    const first = freshCspNonce()
    expect(first).toMatch(/^[A-Za-z0-9+/]{24}$/)
    expect(freshCspNonce()).not.toBe(first)
  })

  it('canonicalizes configured brochure domains and drops only ignored market overrides', () => {
    const target = canonicalBrochureUrl(new URL('http://www.italy.example/sell-pet///?market=de&utm_source=trade'), market, 'GET')!
    expect(target.href).toBe('https://italy.example/vendere-pet?utm_source=trade')
    expect(canonicalBrochureUrl(new URL('https://italy.example/privacy/?market=de'), market, 'HEAD')?.href).toBe('https://italy.example/privacy')
    expect(canonicalBrochureUrl(new URL('https://italy.example/vendere-pet'), market, 'GET')).toBeNull()
    expect(canonicalBrochureUrl(new URL('https://italy.example/api/inquiries/'), market, 'GET')).toBeNull()
    expect(canonicalBrochureUrl(new URL('http://localhost:3000/?market=it'), market, 'GET')).toBeNull()
  })
})

describe('HTTP response policy', () => {
  const response = () => new Response('<h1>Gas Minerali</h1>', { headers: {
    'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, s-maxage=300',
    'cdn-cache-control': 'public', etag: 'old-html-version',
  } })

  it('uses strict nonce CSP and prevents HTML caching on production domains', () => {
    const result = withHttpPolicy(response(), {
      request: new Request('https://italy.example/'), market, development: false,
      nonce: 'generatednonce', supabaseOrigin: 'https://project.supabase.co',
    })
    const csp = result.headers.get('content-security-policy')!
    expect(csp).toContain("script-src 'self' 'nonce-generatednonce'")
    expect(csp).toContain("script-src-attr 'none'")
    expect(csp).toContain("connect-src 'self' https://project.supabase.co")
    expect(csp.split('; ').find(value => value.startsWith('script-src '))).not.toContain('unsafe-inline')
    expect(result.headers.get('cache-control')).toBe('private, no-store')
    expect(result.headers.has('cdn-cache-control')).toBe(false)
    expect(result.headers.has('etag')).toBe(false)
    expect(result.headers.get('content-language')).toBe('it-IT')
    expect(result.headers.get('strict-transport-security')).toBe('max-age=31536000')
    expect(result.headers.has('x-robots-tag')).toBe(false)
  })

  it('keeps HMR unrestricted by script policy in development and never applies HSTS to previews', () => {
    const request = new Request('http://localhost:3000/?market=it')
    const result = withHttpPolicy(response(), { request, market, development: true })
    expect(result.headers.get('content-security-policy')).not.toContain('script-src')
    expect(result.headers.get('strict-transport-security')).toBeNull()
    expect(result.headers.get('x-robots-tag')).toBe('noindex, nofollow')
    expect(isConfiguredProductionHost(new URL('https://unknown.example/'), market)).toBe(false)
  })

  it('makes all errors, private routes and utilities non-indexable and non-cacheable', () => {
    for (const [path, status] of [['/missing', 404], ['/admin', 200], ['/privacy', 200], ['/api/inquiries', 503]] as const) {
      const result = withHttpPolicy(new Response('safe body', { status }), {
        request: new Request(`https://italy.example${path}`), market, development: false, nonce: 'nonce',
      })
      expect(result.headers.get('x-robots-tag')).toBe('noindex, nofollow')
      expect(result.headers.get('cache-control')).toBe('private, no-store')
      expect(result.headers.get('x-content-type-options')).toBe('nosniff')
      expect(result.headers.get('x-frame-options')).toBe('SAMEORIGIN')
    }
    const http = withHttpPolicy(new Response(null, { status: 308 }), { request: new Request('http://italy.example/'), market, development: false })
    expect(http.headers.has('strict-transport-security')).toBe(false)
  })

  it('returns bodyless HEAD responses with the same policy headers', async () => {
    const result = withHttpPolicy(response(), { request: new Request('https://italy.example/', { method: 'HEAD' }), market, development: false, nonce: 'nonce' })
    expect(await result.text()).toBe('')
    expect(result.headers.get('content-language')).toBe('it-IT')
    expect(result.headers.get('cache-control')).toBe('private, no-store')
  })

  it('offers safe localized HTML failures while API failures stay JSON', async () => {
    const result = safeFailureResponse(new Request('https://italy.example/vendere-pet'), market)
    expect(result.status).toBe(500)
    const html = await result.text()
    expect(html).toContain('Impossibile caricare la pagina.')
    expect(html).toContain('href="/"')
    expect(html).not.toContain('<script')
    const api = safeFailureResponse(new Request('https://italy.example/api/inquiries'), market)
    expect(await api.json()).toEqual({ error: 'internal_error' })
  })
})
