import type { Market } from '../tenants/types';

// Actual editorial revision, never the request/build date. Other page dates
// stay omitted until a reliable, route-specific revision is recorded.
export const REGIONAL_CONTENT_REVISION = '2026-12-07';
export function contentRevision(market: Market, path = '/'): string | undefined {
  if (path === '/' || path === '/buy-pet' || path.startsWith('/materials/') || path.startsWith('/offers/')) return '2026-12-07';
  return market.id === 'de' || market.id === 'at' ? REGIONAL_CONTENT_REVISION : undefined;
}
