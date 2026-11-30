import { beforeEach, afterEach, expect, it, vi } from 'vitest';
const values = new Map<string,string>();
beforeEach(() => {
  vi.resetModules(); values.clear();
  vi.stubGlobal('window', {}); vi.stubGlobal('location', new URL('https://petplastika-si.eu/?utm_source=google'));
  vi.stubGlobal('document', { referrer: 'https://www.google.com/', visibilityState: 'visible' });
  vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 Chrome/130.0', webdriver: false, doNotTrack: '0' });
  vi.stubGlobal('localStorage', { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string,v: string) => values.set(key,v), removeItem: (key: string) => values.delete(key), key: (i: number) => [...values.keys()][i], get length() { return values.size; } });
});
afterEach(() => vi.unstubAllGlobals());
it('counts reloads as views while reusing the browser and idle-bounded visit, preserving acquisition', async () => {
  const { trafficIdentity, SESSION_TTL } = await import('./client');
  const now = Date.now(); const first = trafficIdentity(now);
  vi.stubGlobal('location', new URL('https://petplastika-si.eu/blog')); vi.stubGlobal('document', { referrer: 'https://petplastika-si.eu/' });
  const next = trafficIdentity(now + 1000);
  expect(next.visitorId).toBe(first.visitorId); expect(next.sessionId).toBe(first.sessionId); expect(next.source).toBe('google');
  const later = trafficIdentity(now + SESSION_TTL + 1001);
  expect(later.visitorId).toBe(first.visitorId); expect(later.sessionId).not.toBe(first.sessionId); expect(later.source).toBe('direct');
});
it('keeps privacy preferences, audits and admin traffic out of collection', async () => {
  const { browserIsExcluded, INTERNAL_KEY } = await import('./client');
  expect(browserIsExcluded()).toBe(false);
  values.set(INTERNAL_KEY, '1'); expect(browserIsExcluded()).toBe(true); values.clear();
  values.set('sb-project-auth-token','token'); expect(browserIsExcluded()).toBe(true); values.clear();
  for (const override of [{ webdriver: true },{ doNotTrack: '1' },{ globalPrivacyControl: true },{ userAgent: 'HeadlessChrome' }]) {
    vi.stubGlobal('navigator', {userAgent:'Mozilla/5.0',...override}); expect(browserIsExcluded()).toBe(true);
  }
});
it('persists an explicit opt-out across navigation and permits an explicit opt-in', async () => {
  const { browserIsExcluded } = await import('./client');
  vi.stubGlobal('location',new URL('https://petplastika-si.eu/?analytics=off')); expect(browserIsExcluded()).toBe(true);
  vi.stubGlobal('location',new URL('https://petplastika-si.eu/blog')); expect(browserIsExcluded()).toBe(true);
  vi.stubGlobal('location',new URL('https://petplastika-si.eu/?analytics=on')); expect(browserIsExcluded()).toBe(false);
});
it('classifies campaigns, search, AI and mail without retaining private referrers or click IDs', async () => {
  const { attribution, campaignLabel } = await import('./client');
  expect(attribution('', 'https://petplastika-si.eu/?utm_source=li&utm_medium=paid_social&utm_campaign=weekly-pet')).toEqual({ source:'linkedin',channel:'paid',campaign:'weekly-pet' });
  expect(attribution('https://chatgpt.com/?private=sensitive','https://petplastika-si.eu/').source).toBe('ai');
  expect(attribution('https://mail.google.com/mail/private','https://petplastika-si.eu/').source).toBe('email');
  expect(campaignLabel('email@example.com')).toBeNull(); expect(campaignLabel('https://private.example')).toBeNull();
  expect(attribution('', 'https://petplastika-si.eu/?gclid=never-store-this')).toEqual({source:'google',channel:'paid',campaign:null});
});
