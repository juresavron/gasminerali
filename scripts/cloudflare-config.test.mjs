import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { CloudflareConfigError, createCloudflareProductionConfig } from './cloudflare-config.mjs';

// Syntactic fixtures only: no domain ownership or provider access is asserted.
const domains = Object.fromEntries(['si', 'it', 'hu', 'hr', 'cz', 'sk', 'rs', 'at', 'de', 'global'].map(id => [id, `${id}.release-fixture.eu`]));
const env = {
  VITE_MARKET_DOMAINS: JSON.stringify(domains),
  VITE_SUPABASE_URL: 'https://data.release-fixture.eu',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_A1B2C3D4E5F6G7H8',
  VITE_COMPANY_LEGAL_NAME: 'Fixture Polymer d.o.o.',
  VITE_COMPANY_ADDRESS: 'Trg preizkusa 7, 1000 Ljubljana',
  VITE_PRIVACY_EMAIL: 'privacy@release-fixture.eu',
};
const base = {
  name: 'gas-minerali', main: 'index.js', assets: { directory: '../client' },
  compatibility_date: '2026-04-21', compatibility_flags: ['nodejs_compat'],
  rules: [{ type: 'ESModule', globs: ['**/*.js', '**/*.mjs'] }], no_bundle: true,
  observability: { enabled: true }, upload_source_maps: true, workers_dev: true, vars: {},
  configPath: '/project/wrangler.jsonc', userConfigPath: '/project/wrangler.jsonc',
  definedEnvironments: [], dev: { ip: 'localhost' }, services: [], durable_objects: { bindings: [] },
  python_modules: { exclude: ['**/*.pyc'] },
};
const input = (overrides = {}) => ({
  baseConfig: base, domains, env,
  baseConfigPath: '/project/dist/server/wrangler.json',
  outputConfigPath: '/project/.wrangler/release/wrangler.production.json', ...overrides,
});

describe('Cloudflare production config preparation', () => {
  it('puts every active market and its www alias on one Worker without activating preview hosts', () => {
    const result = createCloudflareProductionConfig(input());
    expect(result.name).toBe('gas-minerali');
    expect(result.routes).toHaveLength(20);
    expect(new Set(result.routes.map(route => route.pattern)).size).toBe(20);
    for (const hostname of Object.values(domains)) {
      expect(result.routes).toContainEqual({ pattern: hostname, custom_domain: true });
      expect(result.routes).toContainEqual({ pattern: `www.${hostname}`, custom_domain: true });
    }
    expect(result.workers_dev).toBe(false);
    expect(result.preview_urls).toBe(false);
    expect(result).not.toHaveProperty('account_id');
  });

  it('rebases both artifact paths and preserves required module/runtime settings', () => {
    const options = input();
    const result = createCloudflareProductionConfig(options);
    expect(result.main).toBe('../../dist/server/index.js');
    expect(result.assets.directory).toBe('../../dist/client');
    expect(resolve('/project/.wrangler/release', result.main)).toBe('/project/dist/server/index.js');
    expect(resolve('/project/.wrangler/release', result.assets.directory)).toBe('/project/dist/client');
    expect(result.no_bundle).toBe(true);
    expect(result.rules).toEqual(base.rules);
    expect(result.compatibility_flags).toEqual(['nodejs_compat']);
    expect(result).not.toHaveProperty('configPath');
    expect(result).not.toHaveProperty('userConfigPath');
    expect(result).not.toHaveProperty('dev');
    expect(result).not.toHaveProperty('services');
    expect(result).not.toHaveProperty('python_modules');
    const nested = createCloudflareProductionConfig(input({ outputConfigPath: '/project with spaces/.wrangler/release/nested/live.json', baseConfigPath: '/project with spaces/dist/server/wrangler.json' }));
    expect(nested.main).toBe('../../../dist/server/index.js');
    expect(nested.assets.directory).toBe('../../../dist/client');
  });

  it('can omit www aliases explicitly and includes only selected active markets', () => {
    const selected = { it: 'it.release-fixture.eu', de: 'de.release-fixture.eu' };
    const result = createCloudflareProductionConfig(input({ domains: selected, env: { ...env, VITE_MARKET_DOMAINS: JSON.stringify(selected) }, includeWww: false }));
    expect(result.routes).toEqual([{ pattern: selected.it, custom_domain: true }, { pattern: selected.de, custom_domain: true }]);
  });

  it('does not mutate the build, share nested objects or copy account credentials', () => {
    const before = JSON.stringify(base);
    const secret = 'CLOUDFLARE_TOKEN_MUST_NOT_BE_COPIED';
    const result = createCloudflareProductionConfig(input({ env: { ...env, CLOUDFLARE_API_TOKEN: secret }, accountId: 'A'.repeat(32) }));
    result.observability.enabled = false;
    result.rules[0].globs.push('**/*.txt');
    expect(JSON.stringify(base)).toBe(before);
    expect(result.account_id).toBe('a'.repeat(32));
    expect(JSON.stringify(result)).not.toContain(secret);
  });

  it('rejects incomplete release settings so a staging build alone cannot activate domains', () => {
    for (const incomplete of [{}, { ...env, VITE_MARKET_DOMAINS: '{}' }, { ...env, VITE_SUPABASE_PUBLISHABLE_KEY: '' }, { ...env, VITE_COMPANY_ADDRESS: '' }]) {
      expect(() => createCloudflareProductionConfig(input({ env: incomplete }))).toThrow(CloudflareConfigError);
    }
    expect(base.workers_dev).toBe(true);
    expect(base).not.toHaveProperty('routes');
  });

  it('rejects unknown, reserved, preview, duplicate and conflicting hostname plans', () => {
    for (const selected of [
      { unknown: 'trade.release-fixture.eu' }, { it: 'localhost' }, { it: 'trade.example' },
      { it: 'review.workers.dev' }, { it: 'https://trade.release-fixture.eu' },
      { it: 'same.release-fixture.eu', de: 'www.same.release-fixture.eu' },
      { it: 'it.release-fixture.eu' },
    ]) expect(() => createCloudflareProductionConfig(input({ domains: selected }))).toThrow(CloudflareConfigError);
    expect(() => createCloudflareProductionConfig(input({ domains: { it: 'trade.release-fixture.eu' }, env: { ...env, VITE_MARKET_DOMAINS: '{"it":"www.www.trade.release-fixture.eu"}' } }))).toThrow();
  });

  it('rejects inherited routes, build commands, named environments and unrelated bindings', () => {
    for (const addition of [
      { routes: [{ pattern: 'unreviewed.release-fixture.eu', custom_domain: true }] },
      { route: 'unreviewed.release-fixture.eu/*' }, { build: { command: 'arbitrary command' } },
      { env: { staging: { workers_dev: true } } }, { services: [{ binding: 'OTHER', service: 'other-worker' }] },
      { vars: { CLOUDFLARE_API_TOKEN: 'MUST_NOT_APPEAR' } },
    ]) {
      try { createCloudflareProductionConfig(input({ baseConfig: { ...base, ...addition } })); throw new Error('Expected rejection'); }
      catch (error) { expect(error).toBeInstanceOf(CloudflareConfigError); expect(error.message).not.toContain('MUST_NOT_APPEAR'); }
    }
  });

  it('accepts only complete public runtime aliases for the same project', () => {
    const vars = { SUPABASE_URL: env.VITE_SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY: env.VITE_SUPABASE_PUBLISHABLE_KEY };
    expect(createCloudflareProductionConfig(input({ baseConfig: { ...base, vars } })).vars).toEqual(vars);
    expect(createCloudflareProductionConfig(input({ env: { ...env, ...vars } })).vars).toEqual(vars);
    for (const invalid of [{ SUPABASE_URL: vars.SUPABASE_URL }, { ...vars, SUPABASE_URL: 'https://other.release-fixture.eu' }, { ...vars, SUPABASE_PUBLISHABLE_KEY: 'sb_secret_never_copy' }]) {
      expect(() => createCloudflareProductionConfig(input({ baseConfig: { ...base, vars: invalid } }))).toThrow(CloudflareConfigError);
    }
    expect(() => createCloudflareProductionConfig(input({ baseConfig: { ...base, vars: { SUPABASE_URL: 12, SUPABASE_PUBLISHABLE_KEY: true } } }))).toThrow(CloudflareConfigError);
    expect(() => createCloudflareProductionConfig(input({ env: { ...env, ...vars }, baseConfig: { ...base, vars: { ...vars, SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_DifferentPublicKey' } } }))).toThrow(CloudflareConfigError);
  });

  it('rejects source entries, escaping artifact paths and conflicting account identifiers', () => {
    for (const invalidBase of [
      { ...base, name: 'gas-minerali-staging' }, { ...base, no_bundle: false },
      { ...base, main: 'src/server.ts' }, { ...base, main: '../outside.js' },
      { ...base, main: '..\\outside.js' }, { ...base, assets: { directory: '../../outside' } },
      { ...base, assets: { directory: '..' } }, { ...base, compatibility_flags: [] },
      { ...base, compatibility_date: '2026-02-31' },
    ]) expect(() => createCloudflareProductionConfig(input({ baseConfig: invalidBase }))).toThrow(CloudflareConfigError);
    expect(() => createCloudflareProductionConfig(input({ baseConfigPath: 'relative/wrangler.json' }))).toThrow();
    expect(() => createCloudflareProductionConfig(input({ outputConfigPath: input().baseConfigPath }))).toThrow();
    expect(() => createCloudflareProductionConfig(input({ accountId: 'not-an-account-id' }))).toThrow();
    expect(() => createCloudflareProductionConfig(input({ accountId: 'a'.repeat(32), baseConfig: { ...base, account_id: 'b'.repeat(32) } }))).toThrow();
  });
});
