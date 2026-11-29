import { createClient } from '@supabase/supabase-js';
import { resolveMarketFromUrl } from '../tenants';
import { resolveServerSupabaseConfig } from '../integrations/supabase/config';
import { consumeBoundedBody } from './http-policy';
import { isInquiryEmail } from './inquiry-email';
import { NEWSLETTER_CONSENT_VERSION } from '../newsletter/copy';

import { isUnsubscribeToken } from '../newsletter/model';
export function validateNewsletterSignup(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  if (typeof input.email !== 'string' || !isInquiryEmail(input.email.trim()) || input.consent !== true
    || input.consentVersion !== NEWSLETTER_CONSENT_VERSION || !isUnsubscribeToken(input.unsubscribeToken)
    || (input.website !== undefined && input.website !== null && typeof input.website !== 'string')) return null;
  return { email: input.email.trim().toLowerCase(), consent: true, consentVersion: NEWSLETTER_CONSENT_VERSION, unsubscribeToken: input.unsubscribeToken, website: input.website ?? '' };
}

const json = (body: unknown, status: number) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
export async function handleNewsletterRequest(request: Request, action: 'subscribe' | 'unsubscribe'): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  const url = new URL(request.url);
  if (request.headers.has('origin') && request.headers.get('origin') !== url.origin) return json({ error: 'invalid_origin' }, 403);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return json({ error: 'invalid_content_type' }, 415);
  const market = resolveMarketFromUrl(url);
  if (!market) return json({ error: 'unknown_market' }, 404);
  let input: unknown;
  try {
    const body = await consumeBoundedBody(request);
    if (body instanceof Response) return body;
    if (!body || body.byteLength > 8192) return json({ error: 'invalid_request' }, body ? 413 : 400);
    input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(body));
  } catch { return json({ error: 'invalid_request' }, 400); }
  const signup = action === 'subscribe' ? validateNewsletterSignup(input) : null;
  const token = input && typeof input === 'object' && !Array.isArray(input) ? (input as Record<string, unknown>).token : null;
  if (action === 'subscribe' ? !signup : !isUnsubscribeToken(token)) return json({ error: 'invalid_request' }, 400);
  // A filled honeypot gets the same response, without storing a subscriber.
  if (signup?.website) return json({ accepted: true }, 202);
  const config = resolveServerSupabaseConfig(
    { url: process.env.SUPABASE_URL, key: process.env.SUPABASE_PUBLISHABLE_KEY },
    { url: import.meta.env.VITE_SUPABASE_URL, key: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
  );
  if (!config) return json({ error: 'unavailable' }, 503);
  try {
    const client = createClient(config.url, config.key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await (signup
      ? client.rpc('subscribe_pet_newsletter', { _site_id: market.id, _language: market.language, _payload: signup })
      : client.rpc('unsubscribe_pet_newsletter', { _token: token })).abortSignal(AbortSignal.timeout(10000));
    if (error) return json({ error: error.message.includes('rate_limited') ? 'rate_limited' : 'unavailable' }, error.message.includes('rate_limited') ? 429 : 503);
    if (data !== true) return json({ error: 'unavailable' }, 503);
    return json({ accepted: true }, action === 'subscribe' ? 202 : 200);
  } catch { return json({ error: 'unavailable' }, 503); }
}
