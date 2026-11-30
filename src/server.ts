import startServerEntry from '@tanstack/react-start/server-entry';
import { resolveMarketFromUrl } from './tenants';
import { getBusinessProfile, isBusinessProfileComplete } from './lib/business';
import { parsePublicSupabaseConfig } from './integrations/supabase/config';
import {
  canonicalBrochureUrl, consumeBoundedBody, freshCspNonce, isConfiguredProductionHost,
  policyError, rejectUnusedMethod, safeFailureResponse, trustedRequest, withHttpPolicy,
} from './lib/http-policy';

export default {
  async fetch(incoming: Request): Promise<Response> {
    const url = new URL(incoming.url);
    const market = resolveMarketFromUrl(url);
    const development = import.meta.env.DEV;
    const nonce = development ? undefined : freshCspNonce();
    const browserProject = parsePublicSupabaseConfig(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
    const finish = (response: Response) => withHttpPolicy(response, {
      request: incoming, market, development, nonce, supabaseOrigin: browserProject?.url,
    });

    try {
      // Every body is bounded at the Worker boundary, including unknown hosts,
      // encoded paths and rejected methods. Never reject by Content-Length:
      // leaving an inbound stream untouched breaks subsequent local Workerd requests.
      const body = await consumeBoundedBody(incoming);
      if (body instanceof Response) return finish(body);
      if (!market) return finish(policyError('not_found', 404));
      const rejected = rejectUnusedMethod(url, incoming.method);
      if (rejected) return finish(rejected);
      const canonical = canonicalBrochureUrl(url, market, incoming.method);
      if (canonical) return finish(Response.redirect(canonical.href, 308));

      if (incoming.method === 'POST' && isConfiguredProductionHost(url, market)) {
        if (url.protocol !== 'https:') return finish(policyError('https_required', 403));
        if (!isBusinessProfileComplete(getBusinessProfile())) return finish(policyError('intake_unavailable', 503));
      }
      const request = trustedRequest(incoming, body, nonce);
      // Derive coarse country at the edge; never accept client-supplied location.
      request.headers.delete('x-gas-country');
      const edge = (incoming as Request & { cf?: { country?: string; botManagement?: { verifiedBot?: boolean; score?: number } } }).cf;
      if (edge?.country && /^[A-Z]{2}$/.test(edge.country) && !['XX','T1'].includes(edge.country)) request.headers.set('x-gas-country', edge.country);
      if (url.pathname === '/api/analytics' && (edge?.botManagement?.verifiedBot || (edge?.botManagement?.score !== undefined && edge.botManagement.score < 30))) return finish(Response.json({ accepted: false }, { status: 202 }));
      const response = await startServerEntry.fetch(request);
      // Unexpected framework failures must never expose diagnostics to visitors.
      if (response.status === 500 || (response.status > 500 && !url.pathname.startsWith('/api/'))) {
        return finish(safeFailureResponse(incoming, market));
      }
      return finish(response);
    } catch {
      return finish(safeFailureResponse(incoming, market));
    }
  },
};
