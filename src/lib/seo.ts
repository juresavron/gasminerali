import { MARKETS, PUBLIC_ROUTES, internalPath, isDevelopmentHost, localizedPath, type Market } from "../tenants";
import { contentRevision } from './content-revisions';

function cleanPathname(path: string): string | null {
  const pathname = path.split(/[?#]/, 1)[0];
  // Never turn an absolute, protocol-relative or backslash URL into a
  // cross-market canonical. Public route paths are rooted and slash-stable.
  if (!pathname.startsWith("/") || pathname.startsWith("//") || pathname.includes("\\")) return null;
  return pathname.replace(/\/+$/, "") || "/";
}

function publicInternalPath(market: Market, path: string): string | null {
  const clean = cleanPathname(path);
  if (!clean) return null;
  const internal = internalPath(market, clean);
  return PUBLIC_ROUTES.includes(internal as typeof PUBLIC_ROUTES[number]) ? internal : null;
}

export function canonicalUrl(market: Market, path = "/"): string | null {
  if (!market.domain) return null;
  const cleanPath = cleanPathname(path);
  if (!cleanPath) return null;
  const canonical = new URL(`https://${market.domain}`);
  canonical.pathname = localizedPath(market, internalPath(market, cleanPath));
  return canonical.href;
}

export function hreflangLinks(path = "/") {
  const clean = cleanPathname(path);
  if (!clean || !PUBLIC_ROUTES.includes(clean as typeof PUBLIC_ROUTES[number])) return [];
  const links: { rel: "alternate"; hrefLang: string; href: string }[] = [];
  for (const market of MARKETS) {
    const href = canonicalUrl(market, clean);
    if (href) links.push({ rel: "alternate", hrefLang: market.locale, href });
  }
  const global = MARKETS.find((market) => market.id === "global");
  const fallback = global && canonicalUrl(global, clean);
  if (fallback) links.push({ rel: "alternate", hrefLang: "x-default", href: fallback });
  return links;
}

export function isIndexable(market: Market, url?: URL | string): boolean {
  if (!market.domain) return false;
  // Without a request origin, default to a draft. The caller must prove this
  // is the configured domain before emitting indexable metadata.
  if (!url) return false;
  let parsed: URL;
  try { parsed = typeof url === "string" ? new URL(url) : url; }
  catch { return false; }
  return !parsed.username && !parsed.password
    && !isDevelopmentHost(parsed.hostname)
    && (parsed.origin === `https://${market.domain}` || parsed.origin === `https://www.${market.domain}`);
}

export function buildSeo({ market, path = "/", title, description, url, type = 'website', image }: {
  market: Market;
  path?: string;
  title: string;
  description: string;
  url?: URL | string;
  type?: 'website' | 'article';
  image?: { path: string; width: number; height: number; alt: string };
}) {
  const internal = publicInternalPath(market, path);
  const indexable = Boolean(internal) && isIndexable(market, url);
  const canonical = indexable ? canonicalUrl(market, internal!) : null;
  const locale = new Intl.Locale(market.locale);
  const openGraphLocale = locale.region ? `${locale.language}_${locale.region}` : null;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: indexable ? "index, follow" : "noindex, nofollow" },
      { property: "og:type", content: type },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:site_name", content: "Gas Minerali" },
      ...(openGraphLocale ? [{ property: "og:locale", content: openGraphLocale }] : []),
      ...(canonical ? [{ property: "og:url", content: canonical }] : []),
      { name: "twitter:card", content: "summary_large_image" },
      ...(canonical ? [{ property: "og:image", content: new URL(image?.path ?? "/media/pet-material.webp", canonical).href }, { property: "og:image:width", content: String(image?.width ?? 1800) }, { property: "og:image:height", content: String(image?.height ?? 1200) }, { property: "og:image:alt", content: image?.alt ?? "Gas Minerali · PET materials" }] : []),
    ],
    links: canonical ? [{ rel: "canonical", href: canonical }, ...hreflangLinks(internal!)] : [],
  };
}

/** Escape script terminators and line separators before placing JSON-LD in HTML. */
export function jsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

export function organizationSchema(market: Market) {
  const url = canonicalUrl(market);
  return { "@context": "https://schema.org", "@type": "Organization", name: "Gas Minerali", ...(url ? { url, "@id": `${url}#organization`, logo: new URL('/brand/gas-minerali-mark.svg', url).href } : {}) };
}

export function websiteSchema(market: Market) {
  const url = canonicalUrl(market);
  return { "@context": "https://schema.org", "@type": "WebSite", name: "Gas Minerali", inLanguage: market.locale, ...(url ? { url, "@id": `${url}#website` } : {}) };
}

export function robotsText(market: Market, url?: URL | string): string {
  if (!isIndexable(market, url)) return "User-agent: *\nDisallow: /\n";
  return `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://${market.domain}/sitemap.xml\n`;
}

function escapeXml(value: string): string {
  return value.replace(/[<>&"']/g, (character) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[character]!);
}

export function sitemapXml(market: Market, url?: URL | string): string {
  // Page heads already publish reciprocal hreflang links. Keep the sitemap in
  // the sitemap namespace only: XHTML child elements disable Chrome's native
  // XML tree viewer and make the document appear as concatenated URL text.
  const entries = isIndexable(market, url) ? PUBLIC_ROUTES.map((path) => {
    const loc = canonicalUrl(market, path)!;
    const revised = contentRevision(market, path);
    return `  <url>\n    <loc>${escapeXml(loc)}</loc>${revised ? `\n    <lastmod>${revised}</lastmod>` : ''}\n  </url>`;
  }).join("\n") : "";
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}${entries ? "\n" : ""}</urlset>\n`;
}
