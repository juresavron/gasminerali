import { describe, expect, it } from 'vitest';
import { cloudflareTargetIssues, parseCloudflareAction, wranglerArguments } from './cloudflare.mjs';

describe('Cloudflare command boundaries', () => {
  it('requires an explicit supported action without additional flags', () => {
    for (const action of ['check', 'prepare', 'deploy']) expect(parseCloudflareAction([action])).toBe(action);
    for (const args of [[], ['publish'], ['deploy', '--force'], ['prepare', 'deploy']]) {
      expect(() => parseCloudflareAction(args)).toThrow('Choose exactly one');
    }
  });

  it('always uses dry-run for preparation and packaging checks', () => {
    for (const action of ['check', 'prepare']) {
      const args = wranglerArguments(action, '/config with spaces.json', '/bundle', '/empty.env');
      expect(args).toEqual(['deploy', '--config', '/config with spaces.json', '--env-file', '/empty.env', '--dry-run', '--outdir', '/bundle']);
    }
    expect(wranglerArguments('deploy', '/config', '/bundle', '/empty.env')).toEqual(['deploy', '--config', '/config', '--env-file', '/empty.env', '--strict']);
  });

  it('requires an explicit live account and process token without reflecting values', () => {
    expect(cloudflareTargetIssues({}, false)).toEqual([]);
    expect(cloudflareTargetIssues({}, true)).toHaveLength(2);
    expect(cloudflareTargetIssues({ CLOUDFLARE_ACCOUNT_ID: 'a'.repeat(32), CLOUDFLARE_API_TOKEN: 'not-a-real-token' }, true)).toEqual([]);
    expect(cloudflareTargetIssues({ CLOUDFLARE_ACCOUNT_ID: 'a'.repeat(32), CLOUDFLARE_API_TOKEN: ' ' }, true)).toHaveLength(1);
    const marker = 'a-value-that-must-not-be-printed';
    const issues = cloudflareTargetIssues({ CLOUDFLARE_ACCOUNT_ID: marker }, true);
    expect(issues).toHaveLength(2);
    expect(JSON.stringify(issues)).not.toContain(marker);
  });
});
