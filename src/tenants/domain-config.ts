/** Pure configuration shared by the browser registry and Node release checks. */
export const MARKET_IDS = ['si', 'it', 'hu', 'hr', 'cz', 'sk', 'rs', 'at', 'de', 'global'] as const;
export type MarketId = typeof MARKET_IDS[number];
export const marketIds = new Set<string>(MARKET_IDS);

export function normalizedHost(hostname: string): string {
  return hostname.trim().toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
}

/** Explicit local/preview hosts only; arbitrary production hosts never fall back. */
export function isDevelopmentHost(hostname: string): boolean {
  const host = normalizedHost(hostname);
  return host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0"
    || host === "[::1]" || host.endsWith(".localhost")
    || host.endsWith(".workers.dev") || host.endsWith(".netlify.app")
    || host.endsWith(".vercel.app");
}

/** Configuration contains hostnames only; no example domains are deployed. */
export function parseMarketDomains(raw: string | undefined): Record<string, string> {
  if (!raw?.trim()) return {};
  let parsed: unknown;
  try { parsed = JSON.parse(raw); }
  catch { throw new Error("VITE_MARKET_DOMAINS must be a JSON object of market ids and hostnames."); }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("VITE_MARKET_DOMAINS must be a JSON object.");
  }
  const domains: Record<string, string> = {};
  const used = new Set<string>();
  for (const [id, value] of Object.entries(parsed)) {
    if (!marketIds.has(id)) throw new Error(`Unknown market id in VITE_MARKET_DOMAINS: ${id}`);
    if (typeof value !== "string") throw new Error(`Market ${id} requires a hostname.`);
    const host = value.trim().toLowerCase().replace(/^www\./, "");
    if (!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)
      || isDevelopmentHost(host)) {
      throw new Error(`Market ${id} must use a production hostname without a scheme, path, or port.`);
    }
    if (used.has(host)) throw new Error(`Two markets cannot share the hostname ${host}.`);
    domains[id] = host;
    used.add(host);
  }
  return domains;
}
