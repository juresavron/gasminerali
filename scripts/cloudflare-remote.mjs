const API_ROOT = 'https://api.cloudflare.com/client/v4/';
const ID = /^[a-f0-9]{32}$/i;
const HOST = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const ROUTING_TYPES = new Set(['A', 'AAAA', 'CNAME']);
const RECORD_TYPES = new Set(['A', 'AAAA', 'CAA', 'CERT', 'CNAME', 'DNSKEY', 'DS', 'HTTPS', 'LOC', 'MX', 'NAPTR', 'NS', 'OPENPGPKEY', 'PTR', 'SMIMEA', 'SRV', 'SSHFP', 'SVCB', 'TLSA', 'TXT', 'URI']);

function fail(code, message, hostname) {
  const error = new Error(message + (hostname ? ` (${hostname})` : ''));
  error.name = 'CloudflareRouteSafetyError';
  error.code = code;
  throw error;
}

function object(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
function hostname(value) {
  if (typeof value !== 'string') return null;
  const normalized = value.toLowerCase().replace(/\.$/, '');
  return HOST.test(normalized) ? normalized : null;
}
function integer(value, minimum = 0) { return Number.isSafeInteger(value) && value >= minimum; }

/**
 * Read-only collision check before a separately authorised publication.
 * No credentials, provider error bodies, or private configuration enter errors.
 */
export async function assertCloudflareRoutesSafe({ accountId, token, workerName, hostnames, fetchImpl = fetch } = {}) {
  if (!ID.test(accountId ?? '') || typeof token !== 'string' || !token.trim()
    || typeof workerName !== 'string' || !/^[a-z0-9][a-z0-9-]{0,62}$/.test(workerName)
    || !Array.isArray(hostnames) || !hostnames.length || hostnames.some(host => !hostname(host))
    || typeof fetchImpl !== 'function') fail('invalid_configuration', 'Cloudflare route verification configuration is invalid.');
  const planned = [...new Set(hostnames.map(hostname))];
  const controller = new AbortController();
  let timer;
  const timedOut = new Promise((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      const error = new Error('Cloudflare route verification timed out.');
      error.name = 'CloudflareRouteSafetyError'; error.code = 'timeout'; reject(error);
    }, 45_000);
  });

  async function request(path, params) {
    if (controller.signal.aborted) fail('timeout', 'Cloudflare route verification timed out.');
    const url = new URL(path, API_ROOT);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
    try {
      const response = await fetchImpl(url, {
        method: 'GET', redirect: 'error', signal: controller.signal,
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });
      if (!response?.ok) fail('unreadable', 'Cloudflare route verification could not read required account, zone or DNS information.');
      const body = await response.json();
      if (controller.signal.aborted) fail('timeout', 'Cloudflare route verification timed out.');
      if (!object(body) || body.success !== true || !Array.isArray(body.result)
        || (body.errors !== null && (!Array.isArray(body.errors) || body.errors.length))) fail('malformed_response', 'Cloudflare route verification received an invalid API response.');
      return body;
    } catch (error) {
      if (error?.name === 'CloudflareRouteSafetyError') throw error;
      fail('unreadable', 'Cloudflare route verification could not read required account, zone or DNS information.');
    }
  }

  async function pages(path, params = {}) {
    const results = [];
    let expectedPages;
    let expectedCount;
    for (let page = 1; page <= 1_000; page++) {
      const body = await request(path, { ...params, page, per_page: 100 });
      const info = body.result_info;
      if (!object(info) || info.page !== page || !integer(info.per_page, 1)
        || body.result.length > info.per_page || (info.count !== undefined && info.count !== body.result.length)
        || (info.total_count === undefined && info.total_pages === undefined)
        || (info.total_count !== undefined && !integer(info.total_count))
        || (info.total_pages !== undefined && !integer(info.total_pages))) {
        fail('malformed_pagination', 'Cloudflare route verification received incomplete pagination information.');
      }
      const countPages = info.total_count === undefined ? undefined : Math.max(1, Math.ceil(info.total_count / info.per_page));
      const totalPages = info.total_pages === undefined ? countPages : Math.max(1, info.total_pages);
      if (totalPages > 1_000 || (countPages !== undefined && countPages !== totalPages)
        || (expectedPages !== undefined && expectedPages !== totalPages)
        || (expectedCount !== undefined && expectedCount !== info.total_count)
        || page > totalPages || (page < totalPages && body.result.length !== info.per_page)) {
        fail('malformed_pagination', 'Cloudflare route verification received inconsistent pagination information.');
      }
      expectedPages = totalPages; expectedCount = info.total_count;
      results.push(...body.result);
      if (page === totalPages) {
        if (expectedCount !== undefined && results.length !== expectedCount) fail('malformed_pagination', 'Cloudflare route verification received incomplete paginated results.');
        return results;
      }
    }
    fail('malformed_pagination', 'Cloudflare route verification exceeded its pagination limit.');
  }

  async function verify() {
    const domains = await pages(`accounts/${accountId}/workers/domains`);
    const zones = await pages('zones', { 'account.id': accountId });
    if (domains.some(domain => !object(domain) || !hostname(domain.hostname) || typeof domain.service !== 'string'
      || !domain.service || !ID.test(domain.zone_id ?? '') || !hostname(domain.zone_name)
      || (domain.account_id !== undefined && domain.account_id !== accountId)
      || (domain.environment !== undefined && typeof domain.environment !== 'string'))) {
      fail('malformed_response', 'Cloudflare route verification received invalid custom-domain information.');
    }
    if (zones.some(zone => !object(zone) || !ID.test(zone.id ?? '') || !hostname(zone.name)
      || !object(zone.account) || zone.account.id !== accountId || typeof zone.status !== 'string')) {
      fail('malformed_response', 'Cloudflare route verification received invalid account-zone information.');
    }
    // Wrangler replaces this Worker's domain set. A partial plan must never
    // silently retire an existing production hostname outside the new list.
    const unplanned = domains.find(domain => domain.service === workerName
      && (domain.environment === undefined || domain.environment === 'production')
      && !planned.includes(hostname(domain.hostname)));
    if (unplanned) fail('unplanned_domain_removal', 'Cloudflare publication would remove an existing Worker domain requiring manual review.', hostname(unplanned.hostname));
    const checkedZones = new Set();
    for (const host of planned) {
      const matches = zones.filter(zone => host === hostname(zone.name) || host.endsWith(`.${hostname(zone.name)}`))
        .sort((a, b) => b.name.length - a.name.length);
      const zone = matches[0];
      if (!zone || zone.status !== 'active') fail('unknown_zone', 'Cloudflare route verification requires an active zone in the selected account.', host);
      if (matches[1] && hostname(matches[1].name) === hostname(zone.name)) fail('ambiguous_zone', 'Cloudflare route verification found ambiguous zone ownership.', host);
      checkedZones.add(zone.id);
      const existing = domains.filter(domain => hostname(domain.hostname) === host);
      if (existing.length > 1 || existing.some(domain => domain.service !== workerName || domain.zone_id !== zone.id
        || hostname(domain.zone_name) !== hostname(zone.name) || (domain.environment !== undefined && domain.environment !== 'production'))) {
        fail('domain_conflict', 'Cloudflare custom domain already belongs to another Worker, environment or zone.', host);
      }
      const records = await pages(`zones/${zone.id}/dns_records`, { name: host });
      for (const record of records) {
        if (!object(record) || hostname(record.name) !== host || !RECORD_TYPES.has(record.type)
          || typeof record.content !== 'string') fail('malformed_response', 'Cloudflare route verification received invalid DNS information.', host);
        if (ROUTING_TYPES.has(record.type)) {
          // Provider-managed Custom Domain DNS representation is not a stable
          // documented ownership marker. Even an existing Worker association
          // must not authorize replacing an ordinary address/CNAME record.
          fail('dns_conflict', 'Cloudflare hostname has an existing address or CNAME record requiring manual review.', host);
        }
        if (record.type === 'NS' || record.type === 'HTTPS' || record.type === 'SVCB') {
          fail('dns_conflict', 'Cloudflare hostname has an existing delegation or service-routing record requiring manual review.', host);
        }
      }
    }
    return { checkedHostnames: planned, checkedZones: checkedZones.size };
  }
  try { return await Promise.race([verify(), timedOut]); }
  finally { clearTimeout(timer); controller.abort(); }
}
