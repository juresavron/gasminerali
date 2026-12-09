import type { Market } from '../tenants/types';
import { TRADE_GUIDE_IDS } from '../blog/routes';

// Actual editorial revision, never the request/build date. Other page dates
// stay omitted until a reliable, route-specific revision is recorded.
export const REGIONAL_CONTENT_REVISION = '2026-12-07';
export const TRADE_GUIDE_REVISION = '2026-12-09';
export function contentRevision(market: Market, path = '/'): string | undefined {
  if (TRADE_GUIDE_IDS.some(id => path === `/blog/${id}`)) return undefined;
  if (path === '/' || path === '/blog' || path === '/buy-pet' || path === '/sell-pet' || path.startsWith('/materials/')) return TRADE_GUIDE_REVISION;
  if (path.startsWith('/offers/')) return '2026-12-07';
  return market.id === 'de' || market.id === 'at' ? REGIONAL_CONTENT_REVISION : undefined;
}
