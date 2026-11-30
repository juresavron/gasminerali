import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
const backend = vi.hoisted(() => ({ createClient: vi.fn(), rpc: vi.fn(), abortSignal: vi.fn() }));
vi.mock('@supabase/supabase-js', () => ({ createClient: backend.createClient }));
const signup = { email: ' BUYER+WEEKLY@example.invalid ', consent: true, consentVersion: 'weekly-pet-2026-11-29', unsubscribeToken: 'a'.repeat(64), website: '' };
const post = (body: unknown, path = 'subscribe', headers: Record<string,string> = {}) => new Request(`https://italy.example/api/newsletter/${path}`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
beforeEach(() => {
  vi.resetModules(); vi.stubEnv('VITE_MARKET_DOMAINS', '{"it":"italy.example","si":"slovenia.example"}');
  vi.stubEnv('VITE_SUPABASE_URL', 'https://project.example'); vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_key'); vi.stubEnv('SUPABASE_URL','');vi.stubEnv('SUPABASE_PUBLISHABLE_KEY','');
  backend.createClient.mockReset().mockReturnValue({ rpc: backend.rpc }); backend.rpc.mockReset().mockReturnValue({ abortSignal: backend.abortSignal }); backend.abortSignal.mockReset().mockResolvedValue({ data: true, error: null });
});
afterEach(() => vi.unstubAllEnvs());
describe('weekly availability signup', () => {
  it('binds consent and language to the actual host, returning no subscriber data or token', async () => {
    const { handleNewsletterRequest } = await import('./newsletter');
    const response = await handleNewsletterRequest(post({ ...signup, site_id: 'si', language: 'sl' }), 'subscribe');
    expect(response.status).toBe(202); expect(await response.json()).toEqual({ accepted: true });
    expect(backend.rpc).toHaveBeenCalledWith('subscribe_pet_newsletter', { _site_id: 'it', _language: 'it', _payload: expect.objectContaining({ email: 'buyer+weekly@example.invalid', consent: true }) });
  });
  it('rejects absent/false/string consent, malformed emails and bad tokens before persistence', async () => {
    const { handleNewsletterRequest } = await import('./newsletter');
    for (const patch of [{consent:false},{consent:'true'},{consent:null},{email:'bad@host.invalid?bcc=bad'},{unsubscribeToken:'short'},{consentVersion:'old'}]) expect((await handleNewsletterRequest(post({...signup,...patch}),'subscribe')).status).toBe(400);
    expect(backend.rpc).not.toHaveBeenCalled();
  });
  it('rejects cross-origin and non-JSON requests', async () => {
    const { handleNewsletterRequest } = await import('./newsletter');
    expect((await handleNewsletterRequest(post(signup,'subscribe',{origin:'https://foreign.example'}),'subscribe')).status).toBe(403);
    expect((await handleNewsletterRequest(post(signup,'subscribe',{'content-type':'text/plain'}),'subscribe')).status).toBe(415);
    expect(backend.rpc).not.toHaveBeenCalled();
  });
  it('does not store filled honeypots or claim success on database failure', async () => {
    const { handleNewsletterRequest } = await import('./newsletter');
    expect((await handleNewsletterRequest(post({...signup,website:'spam'}),'subscribe')).status).toBe(202); expect(backend.rpc).not.toHaveBeenCalled();
    backend.abortSignal.mockResolvedValue({data:null,error:{message:'unavailable'}});
    expect((await handleNewsletterRequest(post(signup),'subscribe')).status).toBe(503);
    backend.abortSignal.mockResolvedValue({data:null,error:{message:'rate_limited'}});
    expect((await handleNewsletterRequest(post(signup),'subscribe')).status).toBe(429);
  });
  it('requires an explicit POST for unsubscribe and accepts only a capability token', async () => {
    const { handleNewsletterRequest } = await import('./newsletter');
    expect((await handleNewsletterRequest(new Request('https://italy.example/api/newsletter/unsubscribe'),'unsubscribe')).status).toBe(405);
    expect((await handleNewsletterRequest(post({email:'victim@example.invalid'},'unsubscribe'),'unsubscribe')).status).toBe(400);
    const result=await handleNewsletterRequest(post({token:'a'.repeat(64)},'unsubscribe'),'unsubscribe');
    expect(result.status).toBe(200);expect(await result.json()).toEqual({accepted:true});expect(backend.rpc).toHaveBeenCalledWith('unsubscribe_pet_newsletter',{_token:'a'.repeat(64)});
  });
});
describe('page count intake', () => {
  it('keeps visitor identities separate from page loads and drops bots/privacy requests', async () => {
    const { handleTrafficRequest } = await import('./traffic');
    const body={version:2,eventId:'10000000-0000-0000-0000-000000000001',visitorId:'20000000-0000-0000-0000-000000000001',sessionId:'30000000-0000-0000-0000-000000000001',page:'/',action:'page',source:'google',channel:'search',campaign:null,device:'mobile',email:'must-not-be-stored'};
    const request=(headers:Record<string,string>={})=>new Request('https://italy.example/api/analytics',{method:'POST',headers:{'content-type':'application/json','user-agent':'Mozilla/5.0 Chrome/130.0','x-gas-country':'SI',...headers},body:JSON.stringify(body)});
    expect(await (await handleTrafficRequest(request())).json()).toEqual({accepted:true});
    expect(backend.rpc).toHaveBeenCalledWith('record_pet_traffic',{_site_id:'it',_event:{id:body.eventId,visitor_id:body.visitorId,session_id:body.sessionId,page_key:'/',action:'page',source:'google',channel:'search',campaign:null,device:'mobile',country:'SI'}});
    backend.rpc.mockClear();
    for(const headers of [{'user-agent':'Googlebot'},{dnt:'1'},{'sec-gpc':'1'},{'sec-fetch-site':'cross-site'}] as Record<string,string>[])expect(await (await handleTrafficRequest(request(headers))).json()).toEqual({accepted:false});
    expect(backend.rpc).not.toHaveBeenCalled();
    backend.abortSignal.mockResolvedValue({data:false,error:null});
    expect(await (await handleTrafficRequest(request())).json()).toEqual({accepted:false});
  });
  it('keeps only fixed page/source/device dimensions and actual market', async () => {
    const { handleTrafficRequest } = await import('./traffic');
    const request=new Request('https://italy.example/api/analytics',{method:'POST',headers:{'content-type':'application/json','user-agent':'Mozilla/5.0 Chrome/130.0'},body:JSON.stringify({eventId:'10000000-0000-0000-0000-000000000001',page:'/materiali/scaglie-pet',source:'search',device:'mobile',email:'do-not-store@example.invalid',referrer:'https://private.invalid/?email=private',site_id:'si'})});
    expect((await handleTrafficRequest(request)).status).toBe(202);
    expect(backend.rpc).toHaveBeenCalledWith('record_pet_page_view',{_site_id:'it',_event_id:'10000000-0000-0000-0000-000000000001',_page_key:'/materials/pet-flakes',_source:'search',_device:'mobile'});
  });
  it('does not accept private pages, query strings or arbitrary source labels', async () => {
    const { handleTrafficRequest } = await import('./traffic');
    for(const patch of [{page:'/admin'},{page:'/?email=private@example.invalid'},{source:'private@example.invalid'},{eventId:'not-uuid'}]) {
      const request=new Request('https://italy.example/api/analytics',{method:'POST',headers:{'content-type':'application/json','user-agent':'Mozilla/5.0 Chrome/130.0'},body:JSON.stringify({eventId:'10000000-0000-0000-0000-000000000001',page:'/',source:'direct',device:'mobile',...patch})});
      expect((await handleTrafficRequest(request)).status).toBe(400);
    }
    expect(backend.rpc).not.toHaveBeenCalled();
  });
});
