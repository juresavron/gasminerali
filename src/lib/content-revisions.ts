import type { Market } from '../tenants/types';
import { getBlogCopy } from '../blog/copy';
import { TRADE_GUIDE_PUBLICATION_DATE } from '../blog/routes';

// Actual editorial revision, never the request/build date. Other page dates
// stay omitted until a reliable, route-specific revision is recorded.
export const REGIONAL_CONTENT_REVISION = '2026-12-07';
export const TRADE_GUIDE_REVISION = TRADE_GUIDE_PUBLICATION_DATE;
const buyerPageRevision = '2026-12-17';
const revisedBuyerPaths: Record<string, readonly string[]> = {
  at: ['/blog', '/materials/pet-flakes'],
  de: ['/blog', '/materials/preform-regrind'],
  rs: ['/blog', '/materials/pet-flakes'],
  sk: ['/blog', '/materials/pet-flakes'],
  si: ['/blog', '/buy-pet', '/sell-pet', '/materials/pet-flakes'],
  hr: ['/blog', '/buy-pet', '/sell-pet', '/materials/pet-flakes', '/materials/pet-preforms'],
  it: ['/blog', '/buy-pet', '/sell-pet', '/materials/pet-flakes', '/materials/pet-preforms'],
  cz: ['/blog', '/buy-pet', '/sell-pet', '/materials/pet-flakes', '/materials/pet-preforms'],
  hu: ['/blog', '/buy-pet', '/sell-pet', '/materials/pet-flakes', '/materials/preform-regrind'],
};

export function contentRevision(market: Market, path = '/'): string | undefined {
  if (revisedBuyerPaths[market.id]?.includes(path)) return buyerPageRevision;
  if (path.startsWith('/blog/')) {
    const article = getBlogCopy(market.locale).articles.find(item => path === `/blog/${item.id}`);
    if (article) return article.updatedAt ?? article.publishedAt;
  }
  if (path === '/' || path === '/blog' || path === '/buy-pet' || path === '/sell-pet' || path.startsWith('/materials/')) return TRADE_GUIDE_REVISION;
  if (path.startsWith('/offers/')) return '2026-12-07';
  return market.id === 'de' || market.id === 'at' ? REGIONAL_CONTENT_REVISION : undefined;
}
