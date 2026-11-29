export const ARTICLE_IDS = ['pet-flakes-quality', 'preform-regrind', 'selling-pet-preforms'] as const;
export type ArticleId = typeof ARTICLE_IDS[number];
export type BlogRouteKey = '/blog' | `/blog/${ArticleId}`;
export const BLOG_ROUTES: BlogRouteKey[] = ['/blog', ...ARTICLE_IDS.map(id => `/blog/${id}` as const)];

const slugs: Record<string, readonly [string, string, string]> = {
  sl: ['pet-kosmici-kakovost', 'mlete-predoblike-in-pet-kosmici', 'prodaja-pet-predoblik'],
  en: ARTICLE_IDS,
  it: ['qualita-scaglie-pet', 'macinato-preforme-e-scaglie-pet', 'vendere-preforme-pet'],
  hu: ['pet-pehely-minoseg', 'eloforma-daralek-es-pet-pehely', 'pet-eloforma-eladas'],
  hr: ['kvaliteta-pet-pahuljica', 'mljevene-predforme-i-pet-pahuljice', 'prodaja-pet-predformi'],
  cs: ['kvalita-pet-vlocek', 'drt-z-predlisku-a-pet-vlocky', 'prodej-pet-predlisku'],
  sk: ['kvalita-pet-vlociek', 'drt-z-predliskov-a-pet-vlocky', 'predaj-pet-predliskov'],
  sr: ['kvalitet-pet-pahuljica', 'mlevene-predforme-i-pet-pahuljice', 'prodaja-pet-predformi'],
  de: ['pet-flakes-qualitaet', 'preform-mahlgut-und-pet-flakes', 'pet-preforms-verkaufen'],
};

export function blogRouteMap(language: string): Record<BlogRouteKey, string> {
  const native = slugs[language] ?? slugs.en;
  return Object.fromEntries([['/blog', '/blog'], ...ARTICLE_IDS.map((id, i) => [`/blog/${id}`, `/blog/${native[i]}`])]) as Record<BlogRouteKey, string>;
}

export function isArticleId(value: string): value is ArticleId {
  return ARTICLE_IDS.some(id => id === value);
}
