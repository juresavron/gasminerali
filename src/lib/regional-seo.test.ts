import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCopy } from '../i18n/copy';
import { getPetGuide } from '../i18n/pet-guide';
import { getBlogCopy } from '../blog/copy';
import { articleSchema, getArticle, PUBLISHED_DATE } from '../blog/model';
import { RegionalMaterialGuide } from '../components/RegionalMaterialGuide';
import { REGIONAL_CONTENT_REVISION, TRADE_GUIDE_REVISION } from './content-revisions';
import domains from '../../config/markets.selected.json';

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

const identityPath = (path: string) => path;

describe('German and Austrian regional pages', () => {
  it('uses the full locale for distinct commercial copy and keeps whole preforms purchase-only', () => {
    const germany = getCopy('de-DE');
    const austria = getCopy('de_AT');
    expect(germany.seo.homeTitle).toContain('Deutschland');
    expect(austria.seo.homeTitle).toContain('Österreich');
    for (const title of Object.values(germany.seo.materialTitles)) expect(title).toContain('Deutschland');
    for (const title of Object.values(austria.seo.materialTitles)) expect(title).toContain('Österreich');
    expect(germany.seo.materialTitles['pet-preforms']).toMatch(/^Ankauf ganzer PET-Preforms/);
    expect(austria.seo.materialTitles['pet-preforms']).toMatch(/^Ankauf ganzer PET-Preforms/);
    expect(germany.heroDescription).not.toBe(austria.heroDescription);
    for (const role of ['sell', 'buy'] as const) {
      expect(germany.flow[role].title).not.toBe(austria.flow[role].title);
      expect(germany.flow[role].description).not.toBe(austria.flow[role].description);
    }
    for (const locale of ['de-DE', 'de-AT']) {
      const copy = getCopy(locale);
      expect(copy.heroTitle.join(' ')).toContain('PET-Kunststoff');
      expect(copy.flow.buy.title).toContain('PET-Kunststoff');
      expect(getPetGuide(locale).definition).toContain('rPET');
      expect(copy.materials.filter(material => !material.purchaseOnly).map(material => material.slug)).toEqual(['pet-flakes', 'preform-regrind']);
      expect(copy.materials.find(material => material.slug === 'pet-preforms')?.purchaseOnly).toBe(true);
      for (const material of copy.materials) {
        const html = renderToStaticMarkup(createElement(RegionalMaterialGuide, { locale, slug: material.slug, href: identityPath }));
        expect(html).toContain('regional-material-heading');
        expect(html).toContain('<p>');
        const other = locale === 'de-DE' ? 'de-AT' : 'de-DE';
        expect(html).not.toBe(renderToStaticMarkup(createElement(RegionalMaterialGuide, { locale: other, slug: material.slug, href: identityPath })));
      }
    }
    expect(getPetGuide('de-DE').questions).not.toEqual(getPetGuide('de-AT').questions);
  });

  it('serves distinct article bodies with consistent schema and real revision dates', () => {
    for (const [id, locale] of [['de', 'de-DE'], ['at', 'de-AT']] as const) {
      const market = { id, locale, language: 'de', domain: domains[id], country: id, flag: id };
      const blog = getBlogCopy(locale);
      const other = getBlogCopy(id === 'de' ? 'de-AT' : 'de-DE');
      for (const article of blog.articles) {
        expect(getArticle(locale, article.id)).toBe(article);
        const counterpart = other.articles.find(item => item.id === article.id)!;
        expect(article.title).not.toBe(counterpart.title);
        expect(article.intro).not.toBe(counterpart.intro);
        expect(article.sections.map(section => section.text)).not.toEqual(counterpart.sections.map(section => section.text));
        const schema = articleSchema(market, article);
        expect(schema.headline).toBe(article.title);
        expect(schema.inLanguage).toBe(locale);
        expect(schema.datePublished).toBe(article.inquiryRole ? TRADE_GUIDE_REVISION : PUBLISHED_DATE);
        const buyerRevision = (id === 'at' && article.id === 'recycled-pet-price')
          || (id === 'de' && article.id === 'preform-regrind');
        expect(schema.dateModified).toBe(buyerRevision ? '2026-12-17' : article.inquiryRole ? undefined : REGIONAL_CONTENT_REVISION);
        expect(schema.url).toContain(`https://${domains[id]}/blog/`);
      }
    }
  });

  it('uses the language defaults outside Germany and Austria', () => {
    for (const locale of ['sl-SI', 'it-IT', 'hu-HU', 'hr-HR', 'cs-CZ', 'sk-SK', 'sr-Latn-RS']) {
      const language = locale.split('-')[0];
      expect(getCopy(locale)).toBe(getCopy(language));
      expect(getBlogCopy(locale)).toBe(getBlogCopy(language));
      expect(getPetGuide(locale)).toBe(getPetGuide(language));
      const preforms = renderToStaticMarkup(createElement(RegionalMaterialGuide, { locale, slug: 'pet-preforms', href: identityPath }));
      if (locale === 'hr-HR') expect(preforms).toContain('href="/sell-pet"');
      else expect(preforms).toBe('');
    }
  });

  it('keeps sitemap URLs on their canonical market and dates only revised content', async () => {
    vi.stubEnv('VITE_MARKET_DOMAINS', JSON.stringify(domains));
    const { MARKETS, PUBLIC_ROUTES, localizedPath } = await import('../tenants');
    const { sitemapXml } = await import('./seo');
    const locations: string[] = [];
    for (const market of MARKETS.filter(item => item.domain)) {
      const clean = `https://${market.domain}/sitemap.xml`;
      const xml = sitemapXml(market, clean);
      // Previously submitted cache-busting URLs remain readable while Search Console is migrated.
      expect(sitemapXml(market, `${clean}?v=20261130`)).toBe(xml);
      const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
      expect(urls).toHaveLength(PUBLIC_ROUTES.length);
      for (const url of urls) {
        const parsed = new URL(url);
        expect(parsed.origin).toBe(`https://${market.domain}`);
        expect(parsed.search).toBe('');
        expect(parsed.hash).toBe('');
        expect(parsed.pathname).not.toMatch(/admin|api|privacy|unsubscribe|photo-credits/);
      }
      const buyerPage = ['at', 'rs', 'sk', 'si', 'hr'].includes(market.id) ? 'pet-flakes' : market.id === 'de' ? 'preform-regrind' : null;
      expect(xml).toContain(`<loc>https://${market.domain}/blog</loc>\n    <lastmod>${buyerPage ? '2026-12-17' : TRADE_GUIDE_REVISION}</lastmod>`);
      if (buyerPage) {
        const path = localizedPath(market, `/materials/${buyerPage}`);
        expect(xml).toContain(`<loc>https://${market.domain}${path}</loc>\n    <lastmod>2026-12-17</lastmod>`);
      }
      if (market.id === 'si' || market.id === 'hr') {
        for (const route of ['/buy-pet', '/sell-pet'] as const) {
          expect(xml).toContain(`<loc>https://${market.domain}${localizedPath(market, route)}</loc>\n    <lastmod>2026-12-17</lastmod>`);
        }
      }
      const lastmodCount = ['de', 'at'].includes(market.id) ? 14 : market.id === 'hr' ? 13 : buyerPage ? 12 : 11;
      expect(xml.match(/<lastmod>/g)?.length ?? 0).toBe(lastmodCount);
      locations.push(...urls);
    }
    expect(locations).toHaveLength(9 * PUBLIC_ROUTES.length);
    expect(new Set(locations).size).toBe(locations.length);
  });
});
