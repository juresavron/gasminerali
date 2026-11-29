export type PublicSupabaseConfig = { url: string; key: string }

/** Public clients must never receive a server secret or use cleartext remote auth. */
export function parsePublicSupabaseConfig(urlValue: unknown, keyValue: unknown): PublicSupabaseConfig | null {
  if (typeof urlValue !== 'string' || typeof keyValue !== 'string') return null
  const key = keyValue.trim()
  let url: URL
  try { url = new URL(urlValue.trim()) } catch { return null }
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if ((url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback)) ||
    url.username || url.password || url.search || url.hash || (url.pathname !== '/' && url.pathname !== '')) return null

  let publicKey = /^sb_publishable_[A-Za-z0-9_-]+$/.test(key)
  if (!publicKey) {
    // Legacy Supabase anon JWTs remain supported. Decoding checks key type,
    // not authenticity: the Supabase server still verifies its signature.
    try {
      const parts = key.split('.')
      if (parts.length !== 3 || parts.some(part => !/^[A-Za-z0-9_-]+$/.test(part))) return null
      const encoded = parts[1].replace(/-/g, '+').replace(/_/g, '/')
      const payload = JSON.parse(atob(encoded.padEnd(Math.ceil(encoded.length / 4) * 4, '=')))
      publicKey = payload !== null && typeof payload === 'object' && payload.role === 'anon'
    } catch { return null }
  }
  return publicKey ? { url: url.origin, key } : null
}

/** Never mix partial runtime credentials with a different browser project. */
export function resolveServerSupabaseConfig(
  runtime: { url?: string; key?: string },
  browser: { url?: string; key?: string },
): PublicSupabaseConfig | null {
  const runtimePresent = Boolean(runtime.url || runtime.key)
  const browserPresent = Boolean(browser.url || browser.key)
  const runtimeConfig = runtimePresent ? parsePublicSupabaseConfig(runtime.url, runtime.key) : null
  const browserConfig = browserPresent ? parsePublicSupabaseConfig(browser.url, browser.key) : null
  if ((runtimePresent && !runtimeConfig) || (browserPresent && !browserConfig)) return null
  if (runtimeConfig && browserConfig && runtimeConfig.url !== browserConfig.url) return null
  return runtimeConfig ?? browserConfig
}
