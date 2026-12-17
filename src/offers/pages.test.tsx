import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCopy } from '../i18n/copy';
import { MaterialDetails } from '../components/MaterialDetails';
import { getOfferDetailsCopy } from './detail-copy';
import { getOffersCopy } from './copy';
import { currentOffers, getOffer, offerInquiryDefaults } from './model';
import { OfferPage } from './OfferPage';
import { CurrentOffers } from './CurrentOffers';
import { offerPath } from './routes';

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

async function configured() {
  vi.stubEnv('VITE_MARKET_DOMAINS', JSON.stringify({si:'si.pet.example',it:'it.pet.example',hu:'hu.pet.example',hr:'hr.pet.example',cz:'cz.pet.example',sk:'sk.pet.example',rs:'rs.pet.example',at:'at.pet.example',de:'de.pet.example'}));
  return { ...await import('../tenants'), ...await import('../lib/seo'), ...await import('./schema') };
}

describe('published stock offer pages', () => {
  it('uses native canonical offer URLs with reciprocal alternates and sitemap discovery in every configured market', async () => {
    const { MARKETS, localizedPath, internalPath, buildSeo, sitemapXml } = await configured();
    const { canonicalBrochureUrl } = await import('../lib/http-policy');
    const path = offerPath(currentOffers[0].id);
    for (const market of MARKETS.filter(item => item.domain)) {
      const native = localizedPath(market, path);
      expect(native).not.toBe(path);
      expect(internalPath(market, native)).toBe(path);
      const url = `https://${market.domain}${native}`;
      const seo = buildSeo({ market, path, title: 'PET', description: '22 t', url });
      expect(seo.links).toContainEqual({ rel: 'canonical', href: url });
      expect(seo.links.filter(link => link.rel === 'alternate')).toHaveLength(9);
      expect(sitemapXml(market, `https://${market.domain}/sitemap.xml`)).toContain(`<loc>${url}</loc>`);
      const alias = canonicalBrochureUrl(new URL(`http://www.${market.domain}${path}/?market=de&utm_source=partner`), market, 'GET');
      expect(alias?.href).toBe(`${url}?utm_source=partner`);
      const preview = buildSeo({ market, path, title: 'PET', description: 'PET', url: `http://localhost:3000${native}?market=${market.id}` });
      expect(preview.links).toEqual([]);
      expect(preview.meta).toContainEqual({ name: 'robots', content: 'noindex, nofollow' });
    }
  });

  it('only resolves registered lots and does not index invented offer URLs', async () => {
    const { TENANTS, buildSeo } = await configured();
    for (const id of ['unknown', '__proto__', 'clear-preform-regrind-2026-11-30-extra', '']) {
      expect(getOffer(id)).toBeUndefined();
      expect(buildSeo({ market: TENANTS.si, path: offerPath(id), title: 'PET', description: 'PET', url: 'https://si.pet.example/' }).links).toEqual([]);
    }
  });

  it('renders the recorded quantity, original date, illustration label and enquiry identity in all markets', async () => {
    const { MARKETS, localizedPath, offerPageSchema } = await configured();
    const offer = currentOffers[0];
    for (const market of MARKETS.filter(item => item.domain)) {
      const copy = getCopy(market.locale);
      const t = getOffersCopy(market.language);
      const props = { market, copy, href: (path: string) => localizedPath(market, path), onInquiry: vi.fn() };
      const html = renderToStaticMarkup(createElement(OfferPage, { ...props, offer }));
      expect(html.match(/<h1\b/g)).toHaveLength(1);
      expect(html).toContain('22 t');
      expect(html).toContain('dateTime="2026-11-30"');
      expect(html).toContain(`<figcaption>${copy.design.illustrationLabel}</figcaption>`);
      expect(html).not.toContain(t.ready);
      expect(html).toContain(getOfferDetailsCopy(market.locale).availability);
      const summary = renderToStaticMarkup(createElement(CurrentOffers, props));
      expect(summary).toContain(`href="${localizedPath(market, offerPath(offer.id))}"`);
      const defaults = offerInquiryDefaults(offer, t);
      expect(defaults).toMatchObject({ quantityTonnes: 22, color: 'clear' });
      expect(defaults.notes).toContain(offer.id);
      expect(defaults.notes).toContain('FCA / DAP');
      const schema = JSON.stringify(offerPageSchema(market, offer));
      expect(schema).not.toMatch(/aggregateRating|priceCurrency|InStock|datePublished|PostalAddress/);
      expect(schema).toContain(localizedPath(market, offerPath(offer.id)));
      const inactive = { ...offer, available: false };
      const archived = renderToStaticMarkup(createElement(OfferPage, { ...props, offer: inactive }));
      expect(archived).not.toContain('<button');
      expect(archived).toContain(getOfferDetailsCopy(market.locale).unavailable);
      expect(offerPageSchema(market, inactive).description).toBe(getOfferDetailsCopy(market.locale).unavailable);
    }
  });

  it('keeps German and Austrian quotation guidance distinct', () => {
    expect(getOfferDetailsCopy('de-DE').quoteBody).toContain('Deutschland');
    expect(getOfferDetailsCopy('de-AT').quoteBody).toContain('Österreich');
    expect(getOfferDetailsCopy('de-DE').quoteBody).not.toBe(getOfferDetailsCopy('de-AT').quoteBody);
  });

  it('provides material-specific technical and logistics guidance without changing purchase-only procurement', async () => {
    const { MARKETS } = await configured();
    for (const market of MARKETS) {
      const copy = getCopy(market.locale);
      const rendered = copy.materials.map(material => renderToStaticMarkup(createElement(MaterialDetails, { locale: market.locale, material, copy })));
      expect(new Set(rendered).size).toBe(3);
      for (const html of rendered) {
        expect(html.match(/<h3\b/g)).toHaveLength(3);
        expect(html).not.toContain('<button');
        expect(html).not.toContain('<img');
      }
      expect(rendered[2]).toContain('material-purchase-note');
      expect(copy.materials[2].purchaseOnly).toBe(true);
    }
  });
});
