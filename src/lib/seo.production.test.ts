import { afterEach, describe, expect, it, vi } from 'vitest';

const domains = {
  si: 'si.pet.example', it: 'it.pet.example', hu: 'hu.pet.example',
  hr: 'hr.pet.example', cz: 'cz.pet.example', sk: 'sk.pet.example',
  rs: 'rs.pet.example', at: 'at.pet.example', de: 'de.pet.example',
  global: 'global.pet.example',
};

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

async function configured() {
  vi.stubEnv('VITE_MARKET_DOMAINS', JSON.stringify(domains));
  return {
    ...await import('../tenants'),
    ...await import('./seo'),
    ...await import('../i18n/copy'),
  };
}

describe('production SEO for configured country domains', () => {
  it('emits native self-canonicals and reciprocal hreflang for all configured public pages', async () => {
    const { MARKETS, PUBLIC_ROUTES, localizedPath, canonicalUrl, buildSeo } = await configured();
    for (const market of MARKETS) {
      for (const route of PUBLIC_ROUTES) {
        const url = `https://${market.domain}${localizedPath(market, route)}`;
        const head = buildSeo({ market, path: route, title: 'PET', description: 'PET trading', url });
        expect(head.links.filter(link => link.rel === 'canonical')).toEqual([{ rel: 'canonical', href: url }]);
        expect(head.meta).toContainEqual({ name: 'robots', content: 'index, follow' });
        const alternates = head.links.filter(link => link.rel === 'alternate');
        expect(alternates).toHaveLength(11);
        for (const other of MARKETS) {
          expect(alternates).toContainEqual({ rel: 'alternate', hrefLang: other.locale, href: canonicalUrl(other, route) });
          const reciprocal = buildSeo({ market: other, path: route, title: 'PET', description: 'PET', url: canonicalUrl(other, route)! });
          expect(reciprocal.links).toContainEqual({ rel: 'alternate', hrefLang: market.locale, href: url });
        }
      }
    }
  });

  it('canonicalizes native paths without query, fragment, or a trailing slash', async () => {
    const { TENANTS, canonicalUrl, resolveMarketFromUrl, buildSeo } = await configured();
    const request = new URL('https://it.pet.example/acquistare-pet/?market=si&utm_source=trade#contact');
    expect(resolveMarketFromUrl(request)?.id).toBe('it');
    expect(canonicalUrl(TENANTS.it, '/acquistare-pet/?market=si#contact')).toBe('https://it.pet.example/acquistare-pet');
    const head = buildSeo({ market: TENANTS.it, path: '/acquistare-pet/', title: 'PET', description: 'PET', url: request });
    expect(head.links).toContainEqual({ rel: 'canonical', href: 'https://it.pet.example/acquistare-pet' });
    expect(head.links.every(link => !link.href.includes('?') && !link.href.includes('#'))).toBe(true);
    for (const invalid of ['https://other.example/buy-pet', '//other.example/buy-pet', '/\\other.example/buy-pet', 'buy-pet']) {
      expect(canonicalUrl(TENANTS.it, invalid)).toBeNull();
    }
  });

  it('does not mark an unknown, private, or foreign-locale route indexable', async () => {
    const { TENANTS, buildSeo, hreflangLinks } = await configured();
    for (const path of ['/missing', '/admin', '/api/inquiries', '/materials/unknown-pet', '/materiali/pet-predoblike', '/nakup-pet']) {
      const head = buildSeo({ market: TENANTS.it, path, title: 'PET', description: 'PET', url: `https://it.pet.example${path}` });
      expect(head.meta).toContainEqual({ name: 'robots', content: 'noindex, nofollow' });
      expect(head.links).toEqual([]);
      expect(hreflangLinks(path)).toEqual([]);
    }
  });

  it('requires a proven HTTPS production origin and rejects alternate ports and malformed URLs', async () => {
    const { TENANTS, isIndexable, buildSeo, robotsText, sitemapXml } = await configured();
    for (const url of [undefined, 'not a URL', 'http://it.pet.example/', 'https://it.pet.example:8443/', 'ftp://it.pet.example/', 'https://user@it.pet.example/', 'https://it.pet.example.attacker.example/', 'http://localhost:3000/?market=it', 'https://review.workers.dev/?market=it', 'https://review.vercel.app/?market=it', 'https://review.netlify.app/?market=it']) {
      expect(isIndexable(TENANTS.it, url)).toBe(false);
      expect(buildSeo({ market: TENANTS.it, title: 'PET', description: 'PET', url }).links).toEqual([]);
      expect(robotsText(TENANTS.it, url)).toBe('User-agent: *\nDisallow: /\n');
      expect(sitemapXml(TENANTS.it, url)).not.toContain('<url>');
    }
    expect(isIndexable(TENANTS.it, 'https://it.pet.example/')).toBe(true);
    expect(isIndexable(TENANTS.it, 'https://www.it.pet.example/')).toBe(true);
  });

  it('keeps native sitemaps as readable XML and preserves language alternates in page heads', async () => {
    const { MARKETS, PUBLIC_ROUTES, canonicalUrl, sitemapXml, robotsText, buildSeo } = await configured();
    for (const market of MARKETS) {
      const xml = sitemapXml(market, `https://${market.domain}/sitemap.xml`);
      expect(xml.match(/<url>/g)).toHaveLength(PUBLIC_ROUTES.length);
      const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
      expect(new Set(locations).size).toBe(PUBLIC_ROUTES.length);
      expect(locations).toEqual(PUBLIC_ROUTES.map(path => canonicalUrl(market, path)));
      expect(xml).not.toContain('xhtml');
      expect(xml).toContain('\n  <url>\n    <loc>');
      for (const path of PUBLIC_ROUTES) {
        const seo = buildSeo({ market, path, title: 'PET', description: 'PET', url: canonicalUrl(market, path)! });
        expect(seo.links.filter(link => link.rel === 'alternate')).toHaveLength(11);
      }
      expect(xml).not.toContain('/admin');
      expect(xml).not.toContain('/api/');
      expect(locations).toContain(canonicalUrl(market, '/materials/pet-preforms'));
      expect(robotsText(market, `https://${market.domain}/robots.txt`)).toContain(`Sitemap: https://${market.domain}/sitemap.xml`);
    }
  });

  it('uses valid Open Graph region tags without treating Serbian script as a region', async () => {
    const { TENANTS, buildSeo } = await configured();
    const serbian = buildSeo({ market: TENANTS.rs, title: 'PET', description: 'PET', url: 'https://rs.pet.example/' });
    expect(serbian.meta).toContainEqual({ property: 'og:locale', content: 'sr_RS' });
    expect(serbian.meta).not.toContainEqual({ property: 'og:locale', content: 'sr_Latn_RS' });
    const international = buildSeo({ market: TENANTS.global, title: 'PET', description: 'PET', url: 'https://global.pet.example/' });
    expect(international.meta.some(meta => 'property' in meta && meta.property === 'og:locale')).toBe(false);
  });

  it('publishes three procurement forms while offering only flakes and regrind for sale', async () => {
    const { MARKETS, PUBLIC_ROUTES, getCopy, organizationSchema, websiteSchema } = await configured();
    expect(PUBLIC_ROUTES).toEqual([
      '/', '/sell-pet', '/buy-pet', '/materials/pet-flakes', '/materials/preform-regrind', '/materials/pet-preforms',
      '/blog', '/blog/pet-flakes-quality', '/blog/preform-regrind', '/blog/selling-pet-preforms',
      '/blog/recycled-pet-price', '/blog/pet-lot-sampling', '/blog/pet-shipment-checklist',
      '/offers/clear-preform-regrind-2026-11-30',
    ]);
    for (const market of MARKETS) {
      const copy = getCopy(market.language);
      expect(copy.materials.map(material => material.slug)).toEqual(['pet-flakes', 'preform-regrind', 'pet-preforms']);
      expect(copy.materials.filter(material => !material.purchaseOnly).map(material => material.slug)).toEqual(['pet-flakes', 'preform-regrind']);
      const preforms = copy.materials.find(material => material.slug === 'pet-preforms')!;
      expect(preforms.purchaseOnly).toBe(true);
      expect(preforms.requirements).toHaveLength(5);
      expect(preforms.requirements!.every(parameter => parameter.length > 5)).toBe(true);
      expect(preforms.name).not.toBe(copy.materials[1].name);
      expect(copy.design.illustrationLabel.length).toBeGreaterThan(4);
      expect(copy.heroTitle).toHaveLength(2);
      expect(copy.heroDescription.length).toBeGreaterThan(50);
      expect(copy.sellCta).not.toBe(copy.buyCta);
      expect(Object.keys(copy.seo.materialDescriptions)).toEqual(['pet-flakes', 'preform-regrind', 'pet-preforms']);
      expect(new Set(Object.values(copy.seo.materialDescriptions)).size).toBe(3);
      for (const material of copy.materials) {
        expect(copy.seo.materialDescriptions[material.slug].length).toBeGreaterThan(75);
        expect(copy.seo.materialDescriptions[material.slug].length).toBeLessThan(190);
      }
      const structured = JSON.stringify([organizationSchema(market), websiteSchema(market)]);
      expect(structured).not.toMatch(/PostalAddress|aggregateRating|priceCurrency|availability|telephone|taxID/);
      expect(structured).toContain('Gas Minerali');
    }
  });

  it('gives intact-preform pages purchase-only native metadata on their own market domains', async () => {
    const { MARKETS, getCopy, localizedPath, buildSeo } = await configured();
    const purchaseTerms: Record<string, RegExp> = {
      sl: /odkup/i, en: /we buy/i, it: /acquistiamo/i, hr: /otkup/i,
      de: /ankauf/i, hu: /felvásárlás/i, cs: /výkup/i, sk: /výkup/i, sr: /otkup/i,
    };
    for (const market of MARKETS) {
      const copy = getCopy(market.language);
      const preforms = copy.materials.find(material => material.slug === 'pet-preforms')!;
      const path = '/materials/pet-preforms';
      const url = `https://${market.domain}${localizedPath(market, path)}`;
      const title = `${preforms.name} · Gas Minerali`;
      expect(title).toMatch(purchaseTerms[market.language]);
      const head = buildSeo({ market, path, title, description: copy.seo.materialDescriptions['pet-preforms'], url });
      expect(head.links).toContainEqual({ rel: 'canonical', href: url });
      expect(head.meta).toContainEqual({ name: 'robots', content: 'index, follow' });
      expect(head.meta).toContainEqual({ title });
    }
  });

  it('never includes unconfigured markets in alternates', async () => {
    vi.stubEnv('VITE_MARKET_DOMAINS', JSON.stringify({ si: domains.si, it: domains.it }));
    const { hreflangLinks } = await import('./seo');
    expect(hreflangLinks('/buy-pet')).toEqual([
      { rel: 'alternate', hrefLang: 'sl-SI', href: 'https://si.pet.example/nakup-pet' },
      { rel: 'alternate', hrefLang: 'it-IT', href: 'https://it.pet.example/acquistare-pet' },
    ]);
  });
});

describe('production domain configuration', () => {
  it('rejects malformed, colliding and preview domains before launch', async () => {
    vi.stubEnv('VITE_MARKET_DOMAINS', '');
    const { parseMarketDomains } = await import('../tenants');
    for (const raw of ['null', '[]', '"host.example"', '{', '{"si":false}', '{"si":"https://host.example"}', '{"si":"host.example/path"}', '{"si":"host.example:443"}', '{"si":"user@host.example"}', '{"si":"host..example"}', '{"si":"review.workers.dev"}', '{"si":"127.0.0.1"}', '{"unknown":"host.example"}', '{"si":"HOST.example","it":"www.host.example"}']) {
      expect(() => parseMarketDomains(raw)).toThrow();
    }
    expect(parseMarketDomains('{"si":" WWW.SI.PET.EXAMPLE ","it":"it.pet.example"}')).toEqual({ si: 'si.pet.example', it: 'it.pet.example' });
  });
});
