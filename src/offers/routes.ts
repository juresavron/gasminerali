import { currentOffers } from './model';

export type OfferRouteKey = `/offers/${string}`;
export const offerPath = (id: string): OfferRouteKey => `/offers/${id}`;
export const OFFER_ROUTES = currentOffers.filter(offer => offer.available).map(offer => offerPath(offer.id));

const nativePaths: Record<string, string> = {
  sl: '/ponudbe/prozorni-mlevec-pet-predform-22t',
  it: '/offerte/macinato-preforme-pet-trasparente-22t',
  hu: '/ajanlatok/atlatszo-pet-eloforma-daralek-22t',
  hr: '/ponude/prozirne-mljevene-pet-predforme-22t',
  cs: '/nabidky/cira-drt-z-pet-preforem-22t',
  sk: '/ponuky/cira-drt-z-pet-predliskov-22t',
  sr: '/ponude/providne-mlevene-pet-predforme-22t',
  de: '/angebote/transparentes-pet-preform-mahlgut-22t',
  en: '/offers/clear-pet-preform-regrind-22t',
};

// Every new lot needs its own stable native slug; do not generate URLs from titles.
export function offerRouteMap(language: string): Record<string, string> {
  return { [offerPath('clear-preform-regrind-2026-11-30')]: nativePaths[language] ?? nativePaths.en };
}
