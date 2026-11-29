import assert from 'node:assert/strict';
import { test, vi } from 'vitest';
import { assertCloudflareRoutesSafe } from './cloudflare-remote.mjs';

const accountId = 'a'.repeat(32);
const zoneId = 'b'.repeat(32);
const childZoneId = 'c'.repeat(32);
const token = 'synthetic-private-token-never-log';
const workerName = 'gas-minerali';
const zone = { id: zoneId, name: 'gasminerali.eu', status: 'active', account: { id: accountId } };
const ownDomain = { hostname: 'gasminerali.eu', service: workerName, zone_id: zoneId, zone_name: zone.name, environment: 'production' };

function envelope(result, { page = 1, perPage = 100, total = result.length } = {}) {
  return { success: true, errors: [], result, result_info: { page, per_page: perPage, count: result.length, total_count: total, total_pages: Math.max(1, Math.ceil(total / perPage)) } };
}

function fixture({ domains = [], zones = [zone], records = {}, response } = {}) {
  const calls = [];
  const fetchImpl = async (input, options) => {
    const url = new URL(input);
    calls.push({ url, options });
    assert.equal(url.origin, 'https://api.cloudflare.com');
    assert.equal(options.method, 'GET');
    assert.equal(options.redirect, 'error');
    assert.equal(options.headers.Authorization, `Bearer ${token}`);
    assert.ok(options.signal instanceof AbortSignal);
    if (response) {
      const custom = await response(url, options);
      if (custom) return custom;
    }
    let result;
    if (url.pathname === `/client/v4/accounts/${accountId}/workers/domains`) result = domains;
    else if (url.pathname === '/client/v4/zones') {
      assert.equal(url.searchParams.get('account.id'), accountId);
      result = zones;
    } else if (/^\/client\/v4\/zones\/[a-f0-9]{32}\/dns_records$/.test(url.pathname)) {
      assert.ok(url.searchParams.has('name'));
      result = records[url.searchParams.get('name')] ?? [];
    } else assert.fail('Unexpected API path');
    return Response.json(envelope(result));
  };
  return { calls, run: (overrides = {}) => assertCloudflareRoutesSafe({ accountId, token, workerName, hostnames: ['gasminerali.eu', 'www.gasminerali.eu'], fetchImpl, ...overrides }) };
}

async function rejectsCode(promise, code, host) {
  await assert.rejects(promise, error => {
    assert.equal(error.name, 'CloudflareRouteSafetyError');
    assert.equal(error.code, code);
    assert.ok(!error.message.includes(token));
    assert.ok(!error.message.includes(accountId));
    if (host) assert.ok(error.message.includes(host));
    return true;
  });
}

test('allows clear apex and www hosts through GET-only account-scoped checks', async () => {
  const f = fixture();
  assert.deepEqual(await f.run(), { checkedHostnames: ['gasminerali.eu', 'www.gasminerali.eu'], checkedZones: 1 });
  assert.equal(f.calls.length, 4);
});

test('allows apex mail/verification records without changing them', async () => {
  const f = fixture({ records: { 'gasminerali.eu': [
    { name: 'gasminerali.eu', type: 'MX', content: 'mail.gasminerali.eu' },
    { name: 'gasminerali.eu', type: 'TXT', content: 'synthetic-verification' },
    { name: 'gasminerali.eu', type: 'CAA', content: '0 issue "issuer.invalid"' },
  ] } });
  await f.run();
});

test('allows an existing same-worker production custom domain with no unrelated DNS origin', async () => {
  await fixture({ domains: [ownDomain] }).run();
});

test('blocks unplanned retirement of this Worker\'s explicit or default production domains', async () => {
  for (const environment of ['production', undefined]) {
    await rejectsCode(fixture({ domains: [{ ...ownDomain, hostname: 'legacy.gasminerali.eu', environment }] }).run(),
      'unplanned_domain_removal', 'legacy.gasminerali.eu');
  }
});

test('unplanned domains belonging to other Workers or staging environments remain untouched', async () => {
  await fixture({ domains: [
    { ...ownDomain, hostname: 'another.gasminerali.eu', service: 'another-worker' },
    { ...ownDomain, hostname: 'staging.gasminerali.eu', environment: 'staging' },
  ] }).run();
});

test('undocumented management metadata never bypasses ordinary DNS conflict checks', async () => {
  await rejectsCode(fixture({ domains: [ownDomain], records: { 'gasminerali.eu': [
    { name: 'gasminerali.eu', type: 'AAAA', content: '100::', proxied: true, meta: { origin: 'workers' } },
  ] } }).run(), 'dns_conflict');
});

test('rejects existing domains attached to another Worker, account, zone or environment', async () => {
  for (const change of [{ service: 'another-worker' }, { zone_id: childZoneId }, { zone_name: 'another.eu' }, { environment: 'staging' }]) {
    await rejectsCode(fixture({ domains: [{ ...ownDomain, ...change }] }).run(), 'domain_conflict', 'gasminerali.eu');
  }
  await rejectsCode(fixture({ domains: [{ ...ownDomain, account_id: childZoneId }] }).run(), 'malformed_response');
});

test('rejects duplicate custom-domain ownership records', async () => {
  await rejectsCode(fixture({ domains: [ownDomain, ownDomain] }).run(), 'domain_conflict');
});

test('blocks A, AAAA and CNAME origins, including same-worker ordinary records', async () => {
  for (const type of ['A', 'AAAA', 'CNAME']) {
    for (const domains of [[], [ownDomain]]) {
      await rejectsCode(fixture({ domains, records: { 'gasminerali.eu': [
        { name: 'gasminerali.eu', type, content: 'unrelated-origin.invalid', proxied: true },
      ] } }).run(), 'dns_conflict', 'gasminerali.eu');
    }
  }
});

test('provider-managed-looking DNS without a matching Worker association is blocked', async () => {
  await rejectsCode(fixture({ records: { 'gasminerali.eu': [
    { name: 'gasminerali.eu', type: 'CNAME', content: 'somewhere.invalid', proxied: true, meta: { origin: 'workers' } },
  ] } }).run(), 'dns_conflict');
});

test('uses the longest matching active account zone', async () => {
  const child = { ...zone, id: childZoneId, name: 'trade.gasminerali.eu' };
  const f = fixture({ zones: [zone, child] });
  await f.run({ hostnames: ['www.trade.gasminerali.eu'] });
  assert.ok(f.calls.at(-1).url.pathname.includes(childZoneId));
});

test('rejects missing/pending zones and account mismatches', async () => {
  await rejectsCode(fixture({ zones: [] }).run(), 'unknown_zone');
  await rejectsCode(fixture({ zones: [{ ...zone, status: 'pending' }] }).run(), 'unknown_zone');
  await rejectsCode(fixture({ zones: [{ ...zone, account: { id: childZoneId } }] }).run(), 'malformed_response');
});

test('follows pagination for domains, zones and exact-name DNS records', async () => {
  const seen = new Set();
  const f = fixture({ response: async url => {
    const key = url.pathname + (url.searchParams.get('name') ?? '');
    const page = Number(url.searchParams.get('page'));
    const items = url.pathname.endsWith('/domains') ? [ownDomain, { ...ownDomain, hostname: 'www.gasminerali.eu' }]
      : url.pathname === '/client/v4/zones' ? [zone, { ...zone, id: childZoneId, name: 'other.eu' }]
      : [{ name: url.searchParams.get('name'), type: 'TXT', content: 'first' }, { name: url.searchParams.get('name'), type: 'MX', content: 'mail.invalid' }];
    if (page === 2) seen.add(key);
    return Response.json(envelope([items[page - 1]], { page, perPage: 1, total: 2 }));
  } });
  await f.run();
  assert.equal(seen.size, 4);
});

test('a conflicting record on the final DNS page still blocks publication', async () => {
  const f = fixture({ response: async url => {
    if (!url.pathname.endsWith('/dns_records')) return;
    const page = Number(url.searchParams.get('page'));
    return Response.json(envelope([{ name: url.searchParams.get('name'), type: page === 1 ? 'TXT' : 'A', content: 'synthetic' }], { page, perPage: 1, total: 2 }));
  } });
  await rejectsCode(f.run(), 'dns_conflict');
});

test('fails closed for denied reads and never exposes provider response bodies', async () => {
  await rejectsCode(fixture({ response: async () => new Response(`provider secret ${token}`, { status: 403 }) }).run(), 'unreadable');
  await rejectsCode(fixture({ response: async () => { throw new Error(`provider secret ${token}`); } }).run(), 'unreadable');
});

test('fails closed for malformed success data and incomplete or inconsistent pagination', async () => {
  for (const body of [null, { success: true, result: [] }, { ...envelope([]), success: false },
    { ...envelope([]), result_info: undefined }, { ...envelope([]), result_info: { page: 1, per_page: 100 } },
    { ...envelope([]), result_info: { page: 1, per_page: 100, total_count: 101, total_pages: 1 } }]) {
    await assert.rejects(fixture({ response: async () => Response.json(body) }).run(), error => {
      assert.ok(['malformed_response', 'malformed_pagination'].includes(error.code));
      return true;
    });
  }
});

test('rejects unknown DNS shapes and service/delegation-routing records', async () => {
  for (const record of [null, { name: 'wrong.eu', type: 'TXT', content: 'test' }, { name: 'gasminerali.eu', type: 'NEW_UNKNOWN_TYPE', content: 'test' }]) {
    await rejectsCode(fixture({ records: { 'gasminerali.eu': [record] } }).run(), 'malformed_response');
  }
  for (const type of ['NS', 'HTTPS', 'SVCB']) {
    await rejectsCode(fixture({ records: { 'gasminerali.eu': [{ name: 'gasminerali.eu', type, content: 'other.invalid' }] } }).run(), 'dns_conflict');
  }
});

test('invalid input fails before any fetch call', async () => {
  const f = fixture();
  for (const changes of [{ accountId: 'wrong' }, { token: '' }, { workerName: '../bad' }, { hostnames: [] }, { hostnames: ['https://gasminerali.eu/path'] }]) {
    await rejectsCode(f.run(changes), 'invalid_configuration');
  }
  assert.equal(f.calls.length, 0);
});

test('45-second deadline aborts hung reads and returns a sanitized timeout', async () => {
  vi.useFakeTimers();
  try {
    let signal;
    const pending = assertCloudflareRoutesSafe({ accountId, token, workerName, hostnames: ['gasminerali.eu'], fetchImpl: async (_url, options) => {
      signal = options.signal;
      return new Promise(() => {});
    } });
    const rejected = rejectsCode(pending, 'timeout');
    await vi.advanceTimersByTimeAsync(45_000);
    await rejected;
    assert.equal(signal.aborted, true);
  } finally {
    vi.useRealTimers();
  }
});

test('accepts the hosted custom-domain API success envelope with null errors', async () => {
  await fixture({ response: async url => {
    if (url.pathname.endsWith('/domains')) return Response.json({ ...envelope([ownDomain]), errors: null, messages: null });
  } }).run();
});

test('successful HTTP responses with nonempty or malformed errors still block release', async () => {
  for (const errors of [[{ code: 1000, message: 'reported API failure' }], {}, 'invalid']) {
    await rejectsCode(fixture({ response: async () => Response.json({ ...envelope([]), errors }) }).run(), 'malformed_response');
  }
});
