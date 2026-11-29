import { useEffect, useRef } from 'react';
import { internalPath, PUBLIC_ROUTES, type Market } from '../tenants';
import { trafficSource } from './model';

/** Page counts only: no cookie, storage identifier, IP, full referrer or query string. */
export function TrafficTracker({ market, requestUrl }: { market: Market; requestUrl: string }) {
  const last = useRef('');
  useEffect(() => {
    const path = window.location.pathname;
    const pageKey = internalPath(market, path);
    if (!market.domain || window.location.hostname !== market.domain || !PUBLIC_ROUTES.includes(pageKey as typeof PUBLIC_ROUTES[number])
      || new URLSearchParams(window.location.search).get('audit') === '1' || navigator.webdriver || navigator.doNotTrack === '1' || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl
      || /bot|crawler|spider|preview|lighthouse|headless/i.test(navigator.userAgent)) return;
    const key = `${market.id}:${path}:${requestUrl}`;
    const record = () => {
      if (document.visibilityState !== 'visible' || last.current === key) return;
      last.current = key;
      void fetch('/api/analytics', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ eventId: crypto.randomUUID(), page: path, source: trafficSource(document.referrer, window.location.hostname), device: window.innerWidth < 768 ? 'mobile' : window.innerWidth < 1100 ? 'tablet' : 'desktop' }),
      }).catch(() => undefined);
    };
    record(); document.addEventListener('visibilitychange', record);
    return () => document.removeEventListener('visibilitychange', record);
  }, [market, requestUrl]);
  return null;
}
