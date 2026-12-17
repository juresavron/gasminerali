import type { InquiryDefaults } from '../InquiryForm';

export const currentOffers = [{
  id: 'clear-preform-regrind-2026-11-30',
  publishedOn: '2026-11-30',
  quantityTonnes: 22,
  material: 'regrind' as const,
  color: 'clear' as const,
  deliveryTerms: ['FCA', 'DAP'],
  image: '/media/pet-preform-regrind-illustration.webp',
  available: true,
}];

export type StockOffer = typeof currentOffers[number];
export function getOffer(id: string): StockOffer | undefined {
  return currentOffers.find(offer => offer.id === id);
}

export function offerInquiryDefaults(offer: StockOffer, copy: { title: string; application: string }): InquiryDefaults {
  return {
    quantityTonnes: offer.quantityTonnes, color: offer.color,
    notes: `${copy.title} · ${offer.quantityTonnes} t\n${offer.id} · ${offer.publishedOn}\n${offer.deliveryTerms.join(' / ')}. ${copy.application}.`,
  };
}

export function isPublishedToday(publishedOn: string, now: Date): boolean {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Ljubljana', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const part = (type: string) => parts.find(item => item.type === type)?.value;
  return publishedOn === `${part('year')}-${part('month')}-${part('day')}`;
}

export function formatPublicationDate(publishedOn: string, language: string): string {
  return new Intl.DateTimeFormat(language, {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Ljubljana',
  }).format(new Date(`${publishedOn}T12:00:00Z`));
}
