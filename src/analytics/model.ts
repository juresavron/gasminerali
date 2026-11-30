export const TRAFFIC_SOURCES = ['direct', 'search', 'social', 'email', 'referral', 'internal'] as const;
export const TRAFFIC_DEVICES = ['mobile', 'tablet', 'desktop'] as const;
export function trafficSource(referrer: string, hostname: string): typeof TRAFFIC_SOURCES[number] {
  if (!referrer) return 'direct';
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (host === hostname) return 'internal';
    if (/(^|\.)(mail\.google\.com|outlook\.live\.com|outlook\.office\.com|mail\.proton\.me)$/.test(host)) return 'email';
    if (/(^|\.)(google\.(?:com|[a-z]{2,3}|com\.[a-z]{2}|co\.[a-z]{2})|bing\.com|duckduckgo\.com|ecosia\.org|search\.brave\.com)$/.test(host)) return 'search';
    if (/(^|\.)(linkedin\.com|lnkd\.in|facebook\.com|instagram\.com|t\.co|x\.com|youtube\.com)$/.test(host)) return 'social';
    return 'referral';
  } catch { return 'direct'; }
}
export const pageLabels: Record<string, string> = {
  '/': 'Domov', '/sell-pet': 'Za prodajalce', '/buy-pet': 'Za kupce', '/materials/pet-flakes': 'PET kosmiči',
  '/materials/preform-regrind': 'Mlete predoblike', '/materials/pet-preforms': 'PET predoblike', '/blog': 'Blog',
  '/blog/pet-flakes-quality': 'Blog: kakovost kosmičev', '/blog/preform-regrind': 'Blog: mlete predoblike', '/blog/selling-pet-preforms': 'Blog: prodaja predoblik',
};
