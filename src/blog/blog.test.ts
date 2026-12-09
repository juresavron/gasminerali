import { afterEach, describe, expect, it, vi } from 'vitest';
import { getBlogCopy } from './copy';
import { ARTICLE_IDS, BLOG_ROUTES, TRADE_GUIDE_IDS, TRADE_GUIDE_PUBLICATION_DATE, blogRouteMap } from './routes';
import { getArticle, readingMinutes, articleSchema, PUBLISHED_DATE } from './model';

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

describe('localized PET knowledge section', () => {
  it('provides complete localized guides in every supported language', () => {
    for (const language of ['sl', 'en', 'it', 'hu', 'hr', 'cs', 'sk', 'sr', 'de']) {
      const copy = getBlogCopy(language);
      expect(copy.articles.map(article => article.id)).toEqual(ARTICLE_IDS);
      for (const article of copy.articles) {
        expect(article.sections).toHaveLength(3);
        expect(article.sections.every(section => [section.text, ...(section.points ?? [])].join(' ').length > 130)).toBe(true);
        expect(article.description.length).toBeGreaterThan(60);
        expect(article.intro.length).toBeGreaterThan(100);
        expect(readingMinutes(article)).toBeGreaterThanOrEqual(1);
        expect(getArticle(language, article.id)).toBe(article);
        if (language !== 'en') expect(article.title).not.toBe(getArticle('en', article.id)!.title);
      }
      expect(copy.articles[2].sections[1].points).toHaveLength(5);
      expect(new Set(Object.values(blogRouteMap(language))).size).toBe(BLOG_ROUTES.length);
    }
    expect(getArticle('sl', 'nonexistent')).toBeUndefined();
    expect(getArticle('sl', '__proto__')).toBeUndefined();
    expect(getBlogCopy('__proto__')).toBe(getBlogCopy('en'));
  });

  it('resolves native articles reciprocally without indexing unknown slugs', async () => {
    vi.stubEnv('VITE_MARKET_DOMAINS', JSON.stringify({ si: 'pet.si.example', it: 'pet.it.example', de: 'pet.de.example' }));
    const { MARKETS, PUBLIC_ROUTES, internalPath, localizedPath } = await import('../tenants');
    const { buildSeo, sitemapXml } = await import('../lib/seo');
    for (const market of MARKETS.filter(item => item.domain)) {
      const urls = [];
      for (const id of ARTICLE_IDS) {
        const internal = `/blog/${id}`;
        const path = localizedPath(market, internal);
        const url = `https://${market.domain}${path}`;
        expect(internalPath(market, path)).toBe(internal);
        const article = getArticle(market.language, id)!;
        const seo = buildSeo({ market, path, url, title: article.title, description: article.description, type: 'article' });
        expect(seo.links).toContainEqual({ rel: 'canonical', href: url });
        expect(seo.links.filter(link => link.rel === 'alternate')).toHaveLength(3);
        expect(seo.meta).toContainEqual({ property: 'og:type', content: 'article' });
        const schema = articleSchema(market, article);
        expect(schema).toMatchObject({ '@type': 'BlogPosting', url, inLanguage: market.locale });
        expect(schema.datePublished).toBe(TRADE_GUIDE_IDS.some(guide => guide === id) ? TRADE_GUIDE_PUBLICATION_DATE : PUBLISHED_DATE);
        urls.push(url);
      }
      const sitemap = sitemapXml(market, `https://${market.domain}/sitemap.xml`);
      expect(sitemap.match(/<url>/g)).toHaveLength(PUBLIC_ROUTES.length);
      for (const url of urls) expect(sitemap).toContain(`<loc>${url}</loc>`);
      const missing = buildSeo({ market, path: '/blog/missing', url: `https://${market.domain}/blog/missing`, title: 'Missing', description: 'Missing' });
      expect(missing.links).toEqual([]);
      expect(missing.meta).toContainEqual({ name: 'robots', content: 'noindex, nofollow' });
    }
  });
});
