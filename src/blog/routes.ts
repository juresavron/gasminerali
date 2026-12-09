export const TRADE_GUIDE_IDS = ['recycled-pet-price', 'pet-lot-sampling', 'pet-shipment-checklist'] as const;
export const TRADE_GUIDE_PUBLICATION_DATE = '2026-12-09';
export type TradeGuideId = typeof TRADE_GUIDE_IDS[number];
export const ARTICLE_IDS = ['pet-flakes-quality', 'preform-regrind', 'selling-pet-preforms', ...TRADE_GUIDE_IDS] as const;
export type ArticleId = typeof ARTICLE_IDS[number];
export type BlogRouteKey = '/blog' | `/blog/${ArticleId}`;
export const BLOG_ROUTES: BlogRouteKey[] = ['/blog', ...ARTICLE_IDS.map(id => `/blog/${id}` as const)];

const slugs: Record<string, readonly [string, string, string, string, string, string]> = {
  sl: ['pet-kosmici-kakovost', 'mlete-predoblike-in-pet-kosmici', 'prodaja-pet-predoblik', 'cena-recikliranega-pet', 'vzorcenje-pet-kosmicev', 'priprava-pet-za-odpremo'],
  en: ARTICLE_IDS,
  it: ['qualita-scaglie-pet', 'macinato-preforme-e-scaglie-pet', 'vendere-preforme-pet', 'prezzo-pet-riciclato', 'campionamento-scaglie-pet', 'preparare-pet-per-spedizione'],
  hu: ['pet-pehely-minoseg', 'eloforma-daralek-es-pet-pehely', 'pet-eloforma-eladas', 'ujrahasznositott-pet-ara', 'pet-pehely-mintavetele', 'pet-elokeszitese-szallitasra'],
  hr: ['kvaliteta-pet-pahuljica', 'mljevene-predforme-i-pet-pahuljice', 'prodaja-pet-predformi', 'cijena-recikliranog-pet-a', 'uzorkovanje-pet-pahuljica', 'priprema-pet-a-za-otpremu'],
  cs: ['kvalita-pet-vlocek', 'drt-z-predlisku-a-pet-vlocky', 'prodej-pet-predlisku', 'cena-recyklovaneho-pet', 'vzorkovani-pet-vlocek', 'priprava-pet-na-expedici'],
  sk: ['kvalita-pet-vlociek', 'drt-z-predliskov-a-pet-vlocky', 'predaj-pet-predliskov', 'cena-recyklovaneho-pet', 'vzorkovanie-pet-vlociek', 'priprava-pet-na-expediciu'],
  sr: ['kvalitet-pet-pahuljica', 'mlevene-predforme-i-pet-pahuljice', 'prodaja-pet-predformi', 'cena-recikliranog-pet-a', 'uzorkovanje-pet-pahuljica', 'priprema-pet-a-za-otpremu'],
  de: ['pet-flakes-qualitaet', 'preform-mahlgut-und-pet-flakes', 'pet-preforms-verkaufen', 'recycling-pet-preise', 'pet-flakes-bemustern', 'pet-versand-checkliste'],
};

export function blogRouteMap(language: string): Record<BlogRouteKey, string> {
  const native = Object.hasOwn(slugs, language) ? slugs[language] : slugs.en;
  return Object.fromEntries([['/blog', '/blog'], ...ARTICLE_IDS.map((id, i) => [`/blog/${id}`, `/blog/${native[i]}`])]) as Record<BlogRouteKey, string>;
}

export function isArticleId(value: string): value is ArticleId {
  return ARTICLE_IDS.some(id => id === value);
}
