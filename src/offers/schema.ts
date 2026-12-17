import type { Market } from '../tenants';
import { canonicalUrl } from '../lib/seo';
import { getOffersCopy } from './copy';
import { getOfferDetailsCopy } from './detail-copy';
import type { StockOffer } from './model';
import { offerPath } from './routes';

// A descriptive page, not a priced checkout offer or a fresh inventory assertion.
export function offerPageSchema(market: Market, offer: StockOffer) {
  const url = canonicalUrl(market, offerPath(offer.id));
  const t = getOffersCopy(market.language);
  const details = getOfferDetailsCopy(market.locale);
  return {
    '@context': 'https://schema.org', '@type': 'WebPage',
    name: `${t.title} · ${offer.quantityTonnes} t`,
    description: offer.available ? details.availability : details.unavailable,
    inLanguage: market.locale,
    about: { '@type': 'Thing', name: t.title },
    ...(url ? { url, '@id': url } : {}),
  };
}
