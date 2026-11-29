import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { parsePublicSupabaseConfig } from './config'

// A dedicated Gas Minerali project is required. No Onlyworld connection
// literals or customer data are shared with this application.
export function isSupabaseConfigured(): boolean {
  return Boolean(parsePublicSupabaseConfig(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY))
}

let client: SupabaseClient | undefined

export function getSupabase(): SupabaseClient {
  const config = parsePublicSupabaseConfig(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)
  if (!config) throw new Error('Povezava s poslovnim portalom še ni nastavljena.')
  if (!client) {
    let storage: Storage | undefined
    try { storage = typeof window === 'undefined' ? undefined : window.localStorage } catch { /* Storage may be blocked by the browser. */ }
    client = createClient(
      config.url,
      config.key,
      {
        auth: {
          storage,
          persistSession: Boolean(storage),
          autoRefreshToken: typeof window !== 'undefined',
        },
      },
    )
  }
  return client
}
