import { useEffect, useRef } from 'react';
import { internalPath, PUBLIC_ROUTES, type Market } from '../tenants';
import { sendTraffic } from './client';

/** One view per navigation; bot, privacy and internal exclusions live in client.ts. */
export function TrafficTracker({ market, requestUrl }: { market: Market; requestUrl: string }) {
  const last = useRef('');
  useEffect(() => {
    const path = window.location.pathname;
    const pageKey = internalPath(market, path);
    if (!market.domain || window.location.hostname !== market.domain || !PUBLIC_ROUTES.includes(pageKey as typeof PUBLIC_ROUTES[number])
      ) return;
    const key = `${market.id}:${path}:${requestUrl}`;
    const record = () => {
      if (document.visibilityState !== 'visible' || last.current === key) return;
      last.current = key;
      sendTraffic(path);
    };
    const click = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      const href = link?.getAttribute('href') ?? '';
      if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) sendTraffic(path, 'whatsapp');
      else if (href.startsWith('mailto:')) sendTraffic(path, 'email');
      else if (href.startsWith('tel:')) sendTraffic(path, 'phone');
    };
    record(); document.addEventListener('visibilitychange', record); document.addEventListener('click', click);
    return () => { document.removeEventListener('visibilitychange', record); document.removeEventListener('click', click); };
  }, [market, requestUrl]);
  return null;
}
