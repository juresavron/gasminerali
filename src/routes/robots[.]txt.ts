import { createFileRoute } from '@tanstack/react-router';
import { resolveMarketFromUrl } from '../tenants';
import { robotsText } from '../lib/seo';
export const Route = createFileRoute('/robots.txt')({ server: { handlers: { GET: ({request}) => {
  const market = resolveMarketFromUrl(new URL(request.url));
  if (!market) return new Response('Not found',{status:404});
  return new Response(robotsText(market, request.url),{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
} } } });
