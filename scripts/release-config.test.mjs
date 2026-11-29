import { describe, expect, it } from 'vitest';
import { isProductionHostname, validateProductionConfig } from './release-config.mjs';

// Syntactic fixture only. These names/keys are never used for network calls,
// written to application config, or presented as registered/owned domains.
const fixture = {
  VITE_MARKET_DOMAINS: '{"si":"si.release-fixture.eu","it":"it.release-fixture.eu"}',
  VITE_SUPABASE_URL: 'https://data.release-fixture.eu',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_A1B2C3D4E5F6G7H8',
  VITE_COMPANY_LEGAL_NAME: 'Fixture Polymer d.o.o.',
  VITE_COMPANY_ADDRESS: 'Trg preizkusa 7, 1000 Ljubljana',
  VITE_PRIVACY_EMAIL: 'privacy@release-fixture.eu',
};

const jwt = role => `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.test_signature`;

describe('production release configuration gate', () => {
  it('blocks today’s unconfigured environment while accepting the confirmed default legal name', () => {
    const result = validateProductionConfig({});
    expect(result.ok).toBe(false);
    expect(result.issues.map(issue => issue.variable)).toEqual(['VITE_MARKET_DOMAINS', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY', 'VITE_COMPANY_ADDRESS', 'VITE_PRIVACY_EMAIL']);
  });

  it('accepts a complete static profile without claiming any online verification', () => {
    expect(validateProductionConfig(fixture)).toEqual({ ok: true, configuredMarkets: 2, issues: [] });
    expect(validateProductionConfig({ ...fixture, VITE_COMPANY_LEGAL_NAME: undefined }).ok).toBe(true);
  });

  it.each(['localhost', 'it.localhost', 'review.workers.dev', 'review.vercel.app', 'review.netlify.app', 'example.com', 'sub.example.org', 'host.example', 'host.test', 'host.invalid', 'host.local', '192.168.1.1', '127.0.0.1', '[::1]', '10.0.0.1'])('rejects reserved, local or preview hostname %s', host => {
    expect(isProductionHostname(host)).toBe(false);
    expect(validateProductionConfig({ ...fixture, VITE_MARKET_DOMAINS: JSON.stringify({ si: host }) }).ok).toBe(false);
  });

  it.each(['{}', '[]', '{', '{"unknown":"site.example"}', '{"si":"same.example","it":"www.same.example"}', '{"si":"https://site.example"}', '{"si":"site.example/path"}', '{"si":"site.example:443"}'])('rejects missing, unknown, duplicate or malformed domain mapping %s', raw => {
    expect(validateProductionConfig({ ...fixture, VITE_MARKET_DOMAINS: raw }).issues.some(issue => issue.variable === 'VITE_MARKET_DOMAINS')).toBe(true);
  });

  it('rejects incomplete, privileged, insecure and placeholder Supabase settings', () => {
    for (const override of [
      { VITE_SUPABASE_URL: '' }, { VITE_SUPABASE_PUBLISHABLE_KEY: '' },
      { VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_do_not_print' },
      { VITE_SUPABASE_PUBLISHABLE_KEY: jwt('service_role') },
      { VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test_public_key' },
      { VITE_SUPABASE_URL: 'http://127.0.0.1:54321' },
      { VITE_SUPABASE_URL: 'https://data.example' },
      { VITE_SUPABASE_URL: 'https://192.168.1.1' },
      { VITE_SUPABASE_URL: 'https://data.release-fixture.eu:8443' },
      { VITE_SUPABASE_URL: 'https://user:password@data.release-fixture.eu' },
    ]) expect(validateProductionConfig({ ...fixture, ...override }).ok).toBe(false);
    expect(validateProductionConfig({ ...fixture, VITE_SUPABASE_PUBLISHABLE_KEY: jwt('anon') }).ok).toBe(true);
  });

  it('does not mix runtime and browser projects or partial pairs', () => {
    expect(validateProductionConfig({ ...fixture, SUPABASE_URL: fixture.VITE_SUPABASE_URL }).ok).toBe(false);
    expect(validateProductionConfig({ ...fixture, SUPABASE_URL: 'https://other.release-fixture.eu', SUPABASE_PUBLISHABLE_KEY: fixture.VITE_SUPABASE_PUBLISHABLE_KEY }).ok).toBe(false);
    expect(validateProductionConfig({ ...fixture, SUPABASE_URL: fixture.VITE_SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY: fixture.VITE_SUPABASE_PUBLISHABLE_KEY }).ok).toBe(true);
  });

  it('blocks missing/placeholder controller information', () => {
    for (const override of [{ VITE_COMPANY_LEGAL_NAME: 'TODO' }, { VITE_COMPANY_ADDRESS: '' }, { VITE_COMPANY_ADDRESS: '123 Example Street, City' }, { VITE_PRIVACY_EMAIL: 'privacy@example.com' }]) {
      expect(validateProductionConfig({ ...fixture, ...override }).ok).toBe(false);
    }
  });

  it('never reflects values or parser errors into preflight diagnostics', () => {
    const secret = 'value-that-must-never-appear';
    const result = validateProductionConfig({
      VITE_MARKET_DOMAINS: JSON.stringify({ [secret]: `${secret}.example` }),
      VITE_SUPABASE_URL: `https://${secret}@host.example`,
      VITE_SUPABASE_PUBLISHABLE_KEY: secret,
      VITE_COMPANY_LEGAL_NAME: `<${secret}>`,
      VITE_COMPANY_ADDRESS: `<${secret}>`,
      VITE_PRIVACY_EMAIL: secret,
    });
    expect(result.ok).toBe(false);
    expect(JSON.stringify(result)).not.toContain(secret);
  });
});
