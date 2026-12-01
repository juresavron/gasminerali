import { trafficSource } from './model';

export const VISITOR_KEY = 'gas_visitor_v2';
export const SESSION_KEY = 'gas_session_v2';
export const INTERNAL_KEY = 'gas_internal_traffic';
export const SESSION_TTL = 30 * 60 * 1000;
const VISITOR_TTL = 90 * 24 * 60 * 60 * 1000;
export const BOT_PATTERN = /bot|crawler|spider|crawling|preview|lighthouse|headless|facebookexternalhit|ahrefs|semrush|mj12|pingdom|gtmetrix|curl|wget|python|playwright/i;
const UUID = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
export type TrafficAction = 'page' | 'seller_open' | 'buyer_open' | 'whatsapp' | 'email' | 'phone';
export type Attribution = { source: string; channel: string; campaign: string | null };
type Identity = { id: string; at: number };
type Session = Identity & Attribution;
let memoryVisitor: Identity | undefined;
let memorySession: Session | undefined;

/** Only campaign labels are retained; arbitrary URLs, click IDs and form data are never sent. */
export function campaignLabel(value: unknown): string | null {
  return typeof value === 'string' && /^[a-z0-9][a-z0-9 _.-]{0,79}$/i.test(value) ? value : null;
}
export function attribution(referrer: string, href: string): Attribution {
  const url = new URL(href);
  const params = url.searchParams;
  const utm = (params.get('utm_source') ?? '').toLowerCase();
  let host = ''; try { host = new URL(referrer).hostname.toLowerCase(); } catch { /* Direct visit. */ }
  const aliases: Record<string, string> = { google: 'google', gads: 'google', bing: 'bing', ddg: 'duckduckgo', duckduckgo: 'duckduckgo', linkedin: 'linkedin', li: 'linkedin', facebook: 'facebook', fb: 'facebook', instagram: 'instagram', ig: 'instagram', whatsapp: 'whatsapp', wa: 'whatsapp', newsletter: 'email', email: 'email', chatgpt: 'ai', perplexity: 'ai' };
  const googleClick = ['gclid', 'dclid', 'wbraid', 'gbraid'].some(key => Boolean(params.get(key)));
  let source = aliases[utm];
  if (!source && (googleClick || params.has('gad_source'))) source = 'google';
  if (!source && params.has('msclkid')) source = 'bing';
  if (!source && params.has('fbclid')) source = 'facebook';
  if (!source && /(^|\.)(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com)$/.test(host)) source = 'ai';
  if (!source && /(^|\.)(mail\.google\.com|outlook\.live\.com|outlook\.office\.com|mail\.proton\.me)$/.test(host)) source = 'email';
  if (!source && (/^android-app:\/\/com\.google\.android\.googlequicksearchbox(?:\/|$)/i.test(referrer)
    || /(^|\.)google\.(com|[a-z]{2,3}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host))) source = 'google';
  if (!source) for (const [pattern, name] of [[/(^|\.)bing\.com$/, 'bing'], [/(^|\.)duckduckgo\.com$/, 'duckduckgo'], [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'linkedin'], [/(^|\.)(facebook\.com|messenger\.com)$/, 'facebook'], [/(^|\.)instagram\.com$/, 'instagram'], [/(^|\.)(wa\.me|whatsapp\.com)$/, 'whatsapp']] as const) if (pattern.test(host)) { source = name; break; }
  source ||= trafficSource(referrer, url.hostname);
  if (source === 'internal') source = 'direct';
  const paid = /^(cpc|ppc|paid|paid_social|display)$/i.test(params.get('utm_medium') ?? '') || googleClick || Boolean(params.get('msclkid')) || params.has('gad_source');
  const channel = paid ? 'paid' : ['google', 'bing', 'duckduckgo', 'search'].includes(source) ? 'search' : ['linkedin', 'facebook', 'instagram', 'whatsapp', 'social'].includes(source) ? 'social' : source;
  return { source, channel, campaign: campaignLabel(params.get('utm_campaign')) };
}

export function browserIsExcluded(): boolean {
  if (typeof window === 'undefined') return true;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (navigator.webdriver || navigator.doNotTrack === '1' || nav.globalPrivacyControl || BOT_PATTERN.test(navigator.userAgent)) return true;
  const params = new URLSearchParams(location.search);
  try { if (params.get('analytics') === 'off') localStorage.setItem('gas_analytics_optout','1'); if (params.get('analytics') === 'on') localStorage.removeItem('gas_analytics_optout'); } catch { /* Current-page opt-out still works. */ }
  if (params.get('audit') === '1' || params.get('analytics') === 'off') return true;
  try {
    if (localStorage.getItem('gas_analytics_optout') === '1' || localStorage.getItem(INTERNAL_KEY) === '1') return true;
    // A signed-in administrator's public-page visits are internal traffic too.
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (key && /^sb-.*-auth-token$/.test(key) && localStorage.getItem(key)) return true;
    }
  } catch { /* In-memory measurement when storage is blocked. */ }
  return false;
}

/** One pseudonymous browser per domain; a visit expires after 30 minutes of inactivity. */
export function trafficIdentity(now = Date.now()) {
  let visitor = memoryVisitor;
  let session = memorySession;
  try {
    const v = JSON.parse(localStorage.getItem(VISITOR_KEY) ?? 'null');
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');
    if (v && UUID.test(v.id) && Number.isFinite(v.at) && now >= v.at && now - v.at < VISITOR_TTL) visitor = v;
    if (s && UUID.test(s.id) && Number.isFinite(s.at) && now >= s.at && now - s.at < SESSION_TTL && s.source && s.channel) session = s;
  } catch { /* Blocked or corrupt storage uses memory. */ }
  if (!visitor || now < visitor.at || now - visitor.at >= VISITOR_TTL) visitor = { id: crypto.randomUUID(), at: now };
  if (!session || now < session.at || now - session.at >= SESSION_TTL) session = { id: crypto.randomUUID(), at: now, ...attribution(document.referrer, location.href) };
  // A later search/campaign arrival must not stay hidden behind a direct session.
  // Retain visitor/session identity and never downgrade a known source on internal navigation.
  if (session.source === 'direct') {
    const arrival = attribution(document.referrer, location.href);
    if (arrival.source !== 'direct') session = { ...session, ...arrival };
  }
  session = { ...session, at: now };
  memoryVisitor = visitor; memorySession = session;
  try { localStorage.setItem(VISITOR_KEY, JSON.stringify(visitor)); localStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch { /* Memory still stable. */ }
  return { visitorId: visitor.id, sessionId: session.id, source: session.source, channel: session.channel, campaign: session.campaign };
}

export function sendTraffic(page: string, action: TrafficAction = 'page') {
  if (browserIsExcluded() || document.visibilityState !== 'visible') return;
  const payload = { version: 2, eventId: crypto.randomUUID(), page, action, ...trafficIdentity(), device: innerWidth < 768 ? 'mobile' : innerWidth < 1100 ? 'tablet' : 'desktop' };
  const body = JSON.stringify(payload);
  try {
    if (navigator.sendBeacon?.('/api/analytics', new Blob([body], { type: 'application/json' }))) return;
  } catch { /* Keepalive fallback. */ }
  void fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => undefined);
}
