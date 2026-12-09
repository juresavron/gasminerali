import type { CoreRouteKey, InternalRouteKey, Market } from "./types";
import { BLOG_ROUTES, blogRouteMap } from '../blog/routes';
import { OFFER_ROUTES, offerRouteMap } from '../offers/routes';
import { isDevelopmentHost, marketIds, normalizedHost, parseMarketDomains } from "./domain-config";
export { isDevelopmentHost, parseMarketDomains } from "./domain-config";

export type { InternalRouteKey, Market } from "./types";

const marketDefinitions: Omit<Market, "domain">[] = [
  { id: "si", country: "Slovenia", locale: "sl-SI", language: "sl", flag: "🇸🇮" },
  { id: "it", country: "Italy", locale: "it-IT", language: "it", flag: "🇮🇹" },
  { id: "hu", country: "Hungary", locale: "hu-HU", language: "hu", flag: "🇭🇺" },
  { id: "hr", country: "Croatia", locale: "hr-HR", language: "hr", flag: "🇭🇷" },
  { id: "cz", country: "Czechia", locale: "cs-CZ", language: "cs", flag: "🇨🇿" },
  { id: "sk", country: "Slovakia", locale: "sk-SK", language: "sk", flag: "🇸🇰" },
  { id: "rs", country: "Serbia", locale: "sr-Latn-RS", language: "sr", flag: "🇷🇸" },
  { id: "at", country: "Austria", locale: "de-AT", language: "de", flag: "🇦🇹" },
  { id: "de", country: "Germany", locale: "de-DE", language: "de", flag: "🇩🇪" },
  { id: "global", country: "International", locale: "en", language: "en", flag: "🌐" },
];

const domains = parseMarketDomains(import.meta.env.VITE_MARKET_DOMAINS);

export const MARKETS: Market[] = marketDefinitions.map((market) => ({
  ...market,
  domain: domains[market.id] ?? null,
}));

export const TENANTS: Record<string, Market> = Object.assign(
  Object.create(null), Object.fromEntries(MARKETS.map((market) => [market.id, market])),
);
export const DEV_TENANT: Market = TENANTS.si;

/** Exact configured hostname wins; www is a canonical alias of that host. */
export function resolveTenant(hostname: string | null | undefined): Market | null {
  if (!hostname) return null;
  const host = normalizedHost(hostname);
  const production = host.replace(/^www\./, "");
  const market = MARKETS.find((candidate) => candidate.domain === production);
  if (market) return market;
  if (!isDevelopmentHost(host)) return null;
  const prefix = host.endsWith(".localhost") ? host.slice(0, -".localhost".length) : "";
  return marketIds.has(prefix) ? TENANTS[prefix] : DEV_TENANT;
}

/** Market overrides are useful in previews and never override a real domain. */
export function resolveMarketFromUrl(url: URL): Market | null {
  const resolved = resolveTenant(url.hostname);
  if (!resolved || !isDevelopmentHost(url.hostname)) return resolved;
  const requested = url.searchParams.get("market");
  return requested && marketIds.has(requested) ? TENANTS[requested] : resolved;
}

const localizedRoutes: Record<string, Record<CoreRouteKey, string>> = {
  si: { "/": "/", "/sell-pet": "/prodaja-pet", "/buy-pet": "/nakup-pet", "/materials/pet-flakes": "/materiali/pet-kosmici", "/materials/preform-regrind": "/materiali/mlete-predoblike", "/materials/pet-preforms": "/materiali/pet-predoblike" },
  it: { "/": "/", "/sell-pet": "/vendere-pet", "/buy-pet": "/acquistare-pet", "/materials/pet-flakes": "/materiali/scaglie-pet", "/materials/preform-regrind": "/materiali/macinato-preforme", "/materials/pet-preforms": "/materiali/preforme-pet" },
  hu: { "/": "/", "/sell-pet": "/pet-eladas", "/buy-pet": "/pet-vasarlas", "/materials/pet-flakes": "/anyagok/pet-pehely", "/materials/preform-regrind": "/anyagok/eloforma-daralek", "/materials/pet-preforms": "/anyagok/pet-eloformak" },
  hr: { "/": "/", "/sell-pet": "/prodaja-pet", "/buy-pet": "/kupnja-pet", "/materials/pet-flakes": "/materijali/pet-pahuljice", "/materials/preform-regrind": "/materijali/mljevene-predforme", "/materials/pet-preforms": "/materijali/pet-predforme" },
  cz: { "/": "/", "/sell-pet": "/prodej-pet", "/buy-pet": "/nakup-pet", "/materials/pet-flakes": "/materialy/pet-vlocky", "/materials/preform-regrind": "/materialy/drt-z-preforem", "/materials/pet-preforms": "/materialy/pet-predlisky" },
  sk: { "/": "/", "/sell-pet": "/predaj-pet", "/buy-pet": "/nakup-pet", "/materials/pet-flakes": "/materialy/pet-vlocky", "/materials/preform-regrind": "/materialy/drt-z-predforiem", "/materials/pet-preforms": "/materialy/pet-predlisky" },
  rs: { "/": "/", "/sell-pet": "/prodaja-pet", "/buy-pet": "/kupovina-pet", "/materials/pet-flakes": "/materijali/pet-pahuljice", "/materials/preform-regrind": "/materijali/mlevene-predforme", "/materials/pet-preforms": "/materijali/pet-predforme" },
  at: { "/": "/", "/sell-pet": "/pet-verkaufen", "/buy-pet": "/pet-kaufen", "/materials/pet-flakes": "/materialien/pet-flakes", "/materials/preform-regrind": "/materialien/preform-mahlgut", "/materials/pet-preforms": "/materialien/pet-preforms" },
  de: { "/": "/", "/sell-pet": "/pet-verkaufen", "/buy-pet": "/pet-kaufen", "/materials/pet-flakes": "/materialien/pet-flakes", "/materials/preform-regrind": "/materialien/preform-mahlgut", "/materials/pet-preforms": "/materialien/pet-preforms" },
  global: { "/": "/", "/sell-pet": "/sell-pet", "/buy-pet": "/buy-pet", "/materials/pet-flakes": "/materials/pet-flakes", "/materials/preform-regrind": "/materials/preform-regrind", "/materials/pet-preforms": "/materials/pet-preforms" },
};

export const PUBLIC_ROUTES: InternalRouteKey[] = ["/", "/sell-pet", "/buy-pet", "/materials/pet-flakes", "/materials/preform-regrind", "/materials/pet-preforms", ...BLOG_ROUTES, ...OFFER_ROUTES];

function rewritePath(market: Market, path: string, reverse: boolean): string {
  const entries = Object.entries({ ...(localizedRoutes[market.id] ?? localizedRoutes.global), ...blogRouteMap(market.language), ...offerRouteMap(market.language) })
    .filter(([internal]) => internal !== "/")
    .map(([internal, external]) => reverse ? [external, internal] : [internal, external])
    .sort((a, b) => b[0].length - a[0].length);
  for (const [source, destination] of entries) {
    if (path === source || path.startsWith(`${source}/`) || path.startsWith(`${source}?`) || path.startsWith(`${source}#`)) {
      return destination + path.slice(source.length);
    }
  }
  return path;
}

export function localizedPath(market: Market, internal: string): string {
  return rewritePath(market, internal, false);
}

export function internalPath(market: Market, localized: string): string {
  return rewritePath(market, localized, true);
}
