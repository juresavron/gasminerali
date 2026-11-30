import { createClient } from '@supabase/supabase-js';
import { internalPath, PUBLIC_ROUTES, resolveMarketFromUrl } from '../tenants';
import { consumeBoundedBody } from './http-policy';
import { resolveServerSupabaseConfig } from '../integrations/supabase/config';
import { TRAFFIC_DEVICES, TRAFFIC_SOURCES } from '../analytics/model';
import { BOT_PATTERN, campaignLabel } from '../analytics/client';

export async function handleTrafficRequest(request: Request): Promise<Response> {
  const json = (body: unknown, status: number) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
  const url = new URL(request.url);
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  if (request.headers.has('origin') && request.headers.get('origin') !== url.origin) return json({ error: 'invalid_origin' }, 403);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return json({ error: 'invalid_content_type' }, 415);
  const market = resolveMarketFromUrl(url);
  if (!market) return json({ error: 'unknown_market' }, 404);
  if (request.headers.get('dnt') === '1' || request.headers.get('sec-gpc') === '1'
    || !request.headers.get('user-agent') || BOT_PATTERN.test(request.headers.get('user-agent') ?? '')
    || request.headers.get('sec-fetch-site') === 'cross-site') return json({ accepted: false }, 202);
  let value: Record<string, unknown>;
  try {
    const body = await consumeBoundedBody(request);
    if (body instanceof Response) return body;
    if (!body || body.byteLength > 2048) return json({ error: 'invalid_event' }, 400);
    const parsed: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(body));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return json({ error: 'invalid_event' }, 400);
    value = parsed as Record<string, unknown>;
  } catch { return json({ error: 'invalid_event' }, 400); }
  const uuid = (input: unknown) => typeof input === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(input);
  const v2 = value.version === 2;
  if (!uuid(value.eventId)
    || typeof value.page !== 'string' || value.page.includes('?') || value.page.includes('#')
    || (!v2 && !TRAFFIC_SOURCES.includes(value.source as typeof TRAFFIC_SOURCES[number]))
    || !TRAFFIC_DEVICES.includes(value.device as typeof TRAFFIC_DEVICES[number])) return json({ error: 'invalid_event' }, 400);
  const pageKey = internalPath(market, value.page);
  if (!PUBLIC_ROUTES.includes(pageKey as typeof PUBLIC_ROUTES[number])) return json({ error: 'invalid_event' }, 400);
  if (v2 && (!uuid(value.visitorId) || !uuid(value.sessionId)
    || !['page','seller_open','buyer_open','whatsapp','email','phone'].includes(String(value.action))
    || !['direct','search','social','email','referral','google','bing','duckduckgo','linkedin','facebook','instagram','whatsapp','ai'].includes(String(value.source))
    || !['direct','search','social','email','referral','paid','ai'].includes(String(value.channel))
    || (value.campaign != null && !campaignLabel(value.campaign)))) return json({ error: 'invalid_event' }, 400);
  const config = resolveServerSupabaseConfig({ url: process.env.SUPABASE_URL, key: process.env.SUPABASE_PUBLISHABLE_KEY }, { url: import.meta.env.VITE_SUPABASE_URL, key: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY });
  if (!config) return json({ error: 'unavailable' }, 503);
  try {
    const client = createClient(config.url, config.key, { auth: { persistSession: false, autoRefreshToken: false } });
    const rpc = v2 ? client.rpc('record_pet_traffic', { _site_id: market.id, _event: {
      id: value.eventId, visitor_id: value.visitorId, session_id: value.sessionId,
      page_key: pageKey, action: value.action, source: value.source, channel: value.channel,
      campaign: value.campaign ?? null, device: value.device,
      country: /^[A-Z]{2}$/.test(request.headers.get('x-gas-country') ?? '') ? request.headers.get('x-gas-country') : null,
    } }) : client.rpc('record_pet_page_view', {
      _site_id: market.id, _event_id: value.eventId, _page_key: pageKey, _source: value.source, _device: value.device,
    });
    const { data, error } = await rpc.abortSignal(AbortSignal.timeout(5000));
    return error ? json({ error: 'unavailable' }, 503) : json({ accepted: data === true }, 202);
  } catch { return json({ error: 'unavailable' }, 503); }
}
