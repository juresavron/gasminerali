import { createFileRoute } from '@tanstack/react-router';
import { resolveMarketFromUrl } from '../tenants';
import { sitemapXml } from '../lib/seo';
export const Route = createFileRoute('/sitemap.xml')({ server: { handlers: { GET: ({request}) => {
  const market = resolveMarketFromUrl(new URL(request.url));
  if (!market) return new Response('Not found',{status:404});
  return new Response(sitemapXml(market, request.url),{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'no-store'}});
} } } });
