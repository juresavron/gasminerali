import { describe, expect, it } from 'vitest'
import { parsePublicSupabaseConfig, resolveServerSupabaseConfig } from './config'

const publicKey = 'sb_publishable_test_public_key'
const jwt = (role: string) => `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({ role })).replaceAll('=', '')}.test_signature`

describe('public Supabase configuration', () => {
  it('accepts HTTPS project roots and local Supabase development without changing credentials', () => {
    expect(parsePublicSupabaseConfig(' https://project.example/ ', ` ${publicKey} `)).toEqual({ url: 'https://project.example', key: publicKey })
    expect(parsePublicSupabaseConfig('http://127.0.0.1:54321', publicKey)?.url).toBe('http://127.0.0.1:54321')
    expect(parsePublicSupabaseConfig('http://localhost:54321', jwt('anon'))?.key).toBe(jwt('anon'))
  })

  it('rejects private keys, privileged JWTs, remote cleartext auth and credential-bearing URLs', () => {
    for (const key of ['sb_secret_do_not_expose', jwt('service_role'), jwt('authenticated'), 'not-a-public-key', '']) {
      expect(parsePublicSupabaseConfig('https://project.example', key)).toBeNull()
    }
    for (const url of ['http://project.example', 'https://user:password@project.example', 'https://project.example/path', 'https://project.example?key=value', 'https://project.example#fragment', 'file:///tmp/project']) {
      expect(parsePublicSupabaseConfig(url, publicKey)).toBeNull()
    }
  })

  it('never combines incomplete pairs or sends inquiries to a different browser project', () => {
    const browser = { url: 'https://browser.example', key: publicKey }
    expect(resolveServerSupabaseConfig({}, browser)).toEqual(browser)
    expect(resolveServerSupabaseConfig({ url: 'https://runtime.example', key: publicKey }, browser)).toBeNull()
    expect(resolveServerSupabaseConfig({ url: browser.url }, browser)).toBeNull()
    expect(resolveServerSupabaseConfig({ key: publicKey }, browser)).toBeNull()
    expect(resolveServerSupabaseConfig({ url: browser.url, key: publicKey }, {})).toEqual(browser)
    expect(resolveServerSupabaseConfig({}, {})).toBeNull()
  })
})
