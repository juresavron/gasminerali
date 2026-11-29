import { describe, expect, it } from 'vitest';
import { assertExistingDomains } from './cloudflare-upload-version.mjs';

describe('code-only version release guard', () => {
  const config = { name: 'gas-minerali', account_id: 'a'.repeat(32), workers_dev: false, preview_urls: false, routes: [{ pattern: 'pet.example', custom_domain: true }, { pattern: 'www.pet.example', custom_domain: true }] };
  const response = () => ({ success: true, errors: null, result_info: { total_count: 2 }, result: config.routes.map(route => ({ hostname: route.pattern, service: 'gas-minerali', environment: 'production', enabled: true, previews_enabled: false })) });
  it('permits an exact set without requiring DNS mutations', () => {
    expect(() => assertExistingDomains(config, response())).not.toThrow();
  });
  it('rejects partial, foreign, duplicate or disabled bindings', () => {
    for (const mutate of [
      body => body.result.pop(),
      body => { body.result[0].service = 'another-worker'; },
      body => { body.result[0].environment = 'staging'; },
      body => { body.result[0].hostname = 'foreign.example'; },
      body => { body.result[0].enabled = false; },
      body => { body.result[0].previews_enabled = true; },
      body => { body.result[0].hostname = body.result[1].hostname; },
      body => { body.result_info.total_count = 3; },
      body => { body.errors = [{ code: 1 }]; },
    ]) { const body = response(); mutate(body); expect(() => assertExistingDomains(config, body)).toThrow(/exact/); }
    expect(() => assertExistingDomains({ ...config, workers_dev: true }, response())).toThrow(/exact/);
    expect(() => assertExistingDomains({ ...config, routes: [] }, response())).toThrow(/exact/);
  });
});
