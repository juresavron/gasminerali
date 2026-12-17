import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

describe("market routing", () => {
  it("keeps every production domain unconfigured by default and rejects unknown hosts", async () => {
    vi.stubEnv("VITE_MARKET_DOMAINS", "");
    const { MARKETS, resolveTenant, resolveMarketFromUrl } = await import("./index");
    expect(MARKETS).toHaveLength(10);
    expect(MARKETS.every((market) => market.domain === null)).toBe(true);
    expect(resolveTenant("unknown.example")).toBeNull();
    expect(resolveMarketFromUrl(new URL("https://unknown.example/?market=it"))).toBeNull();
  });

  it("selects local market prefixes and query previews without overriding real hosts", async () => {
    vi.stubEnv("VITE_MARKET_DOMAINS", '{"si":"slovenia.example","it":"italy.example"}');
    const { resolveTenant, resolveMarketFromUrl } = await import("./index");
    expect(resolveTenant("IT.localhost:3000")?.id).toBe("it");
    expect(resolveTenant("localhost")?.id).toBe("si");
    expect(resolveTenant("www.italy.example")?.id).toBe("it");
    expect(resolveTenant("italy.example.attacker.example")).toBeNull();
    expect(resolveMarketFromUrl(new URL("http://localhost:3000/?market=hu"))?.id).toBe("hu");
    expect(resolveMarketFromUrl(new URL("http://localhost:3000/?market=constructor"))?.id).toBe("si");
    expect(resolveTenant("__proto__.localhost")?.id).toBe("si");
    expect(resolveMarketFromUrl(new URL("https://italy.example/?market=hu"))?.id).toBe("it");
  });

  it("rejects ambiguous or malformed domain configuration", async () => {
    const { parseMarketDomains } = await import("./index");
    expect(() => parseMarketDomains('{"si":"https://host.example"}')).toThrow();
    expect(() => parseMarketDomains('{"si":"one.example","it":"www.one.example"}')).toThrow();
    expect(() => parseMarketDomains('{"unknown":"one.example"}')).toThrow();
    expect(() => parseMarketDomains('{"si":"localhost"}')).toThrow();
  });

  it("round trips every material and buy/sell path in every market", async () => {
    const { MARKETS, PUBLIC_ROUTES, localizedPath, internalPath } = await import("./index");
    for (const market of MARKETS) {
      for (const route of PUBLIC_ROUTES) {
        expect(internalPath(market, localizedPath(market, route))).toBe(route);
        const withQuery = `${route}?quality=clear#inquiry`;
        expect(internalPath(market, localizedPath(market, withQuery))).toBe(withQuery);
      }
    }
  });

  it("uses native paths for intact PET preform procurement in all ten markets", async () => {
    const { TENANTS, localizedPath, internalPath } = await import("./index");
    const paths = {
      si: "/materiali/pet-predoblike", it: "/materiali/preforme-pet", hu: "/anyagok/pet-eloformak",
      hr: "/materijali/pet-predforme", cz: "/materialy/pet-predlisky", sk: "/materialy/pet-predlisky",
      rs: "/materijali/pet-predforme", at: "/materialien/pet-preforms", de: "/materialien/pet-preforms",
      global: "/materials/pet-preforms",
    };
    for (const [market, path] of Object.entries(paths)) {
      expect(localizedPath(TENANTS[market], "/materials/pet-preforms")).toBe(path);
      expect(internalPath(TENANTS[market], path)).toBe("/materials/pet-preforms");
    }
  });
});

describe("market SEO", () => {
  it("never emits indexable preview metadata or fictional sitemap URLs", async () => {
    vi.stubEnv("VITE_MARKET_DOMAINS", "");
    const { DEV_TENANT } = await import("./index");
    const { buildSeo, canonicalUrl, hreflangLinks, sitemapXml, robotsText } = await import("../lib/seo");
    const metadata = buildSeo({ market: DEV_TENANT, title: "PET", description: "PET material", url: "http://localhost:3000/" });
    expect(canonicalUrl(DEV_TENANT)).toBeNull();
    expect(metadata.meta).toContainEqual({ name: "robots", content: "noindex, nofollow" });
    expect(metadata.links).toEqual([]);
    expect(hreflangLinks()).toEqual([]);
    expect(sitemapXml(DEV_TENANT)).not.toContain("<url>");
    expect(robotsText(DEV_TENANT)).toContain("Disallow: /");
  });

  it("uses native canonical paths and only configured markets in reciprocal alternates", async () => {
    vi.stubEnv("VITE_MARKET_DOMAINS", '{"si":"slovenia.example","it":"italy.example","global":"global.example"}');
    const { TENANTS, PUBLIC_ROUTES } = await import("./index");
    const { buildSeo, canonicalUrl, sitemapXml, robotsText } = await import("../lib/seo");
    const seo = buildSeo({ market: TENANTS.it, path: "/buy-pet", title: "PET", description: "PET material", url: "https://italy.example/acquistare-pet" });
    expect(seo.links).toContainEqual({ rel: "canonical", href: "https://italy.example/acquistare-pet" });
    expect(seo.links).toContainEqual({ rel: "alternate", hrefLang: "sl-SI", href: "https://slovenia.example/nakup-pet" });
    expect(seo.links).toContainEqual({ rel: "alternate", hrefLang: "x-default", href: "https://global.example/buy-pet" });
    expect(seo.meta).toContainEqual({ name: "robots", content: "index, follow" });
    expect(canonicalUrl(TENANTS.it, "//untrusted.example/path")).toBeNull();
    expect(sitemapXml(TENANTS.it, "https://italy.example/sitemap.xml").match(/<url>/g)).toHaveLength(PUBLIC_ROUTES.length);
    expect(sitemapXml(TENANTS.it, "https://italy.example/sitemap.xml")).toContain("/materiali/preforme-pet");
    expect(robotsText(TENANTS.it, "https://italy.example/robots.txt")).toContain("Sitemap: https://italy.example/sitemap.xml");
    expect(buildSeo({ market: TENANTS.it, title: "PET", description: "PET", url: "http://localhost/" }).links).toEqual([]);
  });

  it("escapes embedded JSON-LD script terminators", async () => {
    const { jsonLd } = await import("../lib/seo");
    const value = { name: "</script><script>alert(1)</script>" };
    expect(jsonLd(value)).not.toContain("<");
    expect(JSON.parse(jsonLd(value))).toEqual(value);
  });
});
