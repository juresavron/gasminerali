import type { Market } from '../tenants/types';
import { TRADE_GUIDE_IDS, TRADE_GUIDE_PUBLICATION_DATE } from '../blog/routes';

// Actual editorial revision, never the request/build date. Other page dates
// stay omitted until a reliable, route-specific revision is recorded.
export const REGIONAL_CONTENT_REVISION = '2026-12-07';
export const TRADE_GUIDE_REVISION = TRADE_GUIDE_PUBLICATION_DATE;
export function contentRevision(market: Market, path = '/'): string | undefined {
  if (TRADE_GUIDE_IDS.some(id => path === `/blog/${id}`)) return TRADE_GUIDE_PUBLICATION_DATE;
  if (path === '/' || path === '/blog' || path === '/buy-pet' || path === '/sell-pet' || path.startsWith('/materials/')) return TRADE_GUIDE_REVISION;
  if (path.startsWith('/offers/')) return '2026-12-07';
  return market.id === 'de' || market.id === 'at' ? REGIONAL_CONTENT_REVISION : undefined;
}
