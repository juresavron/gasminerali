import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Download, Mail, RefreshCw, Search } from 'lucide-react';
import { getSupabase } from '../integrations/supabase/client';
import { checkAdminQuery, WorkspaceAccessError, type AdminAccessLost } from './AnalyticsDashboard';
import { csvCell } from '../newsletter/model';

type Subscriber = { id: string; email: string; site_id: string; language: string; status: 'active' | 'unsubscribed'; consent_at: string; created_at: string; unsubscribed_at: string | null; unsubscribe_token?: string };
const date = (value: string) => new Intl.DateTimeFormat('sl-SI', { dateStyle: 'medium', timeZone: 'Europe/Ljubljana' }).format(new Date(value));
const pageSize = 25;

export function NewsletterSubscribers({ userId, siteId, sites, onAccessLost }: { userId: string; siteId: string; sites: Array<{ id: string; name: string; domain: string | null }>; onAccessLost: AdminAccessLost }) {
  const [status, setStatus] = useState('active');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pending, setPending] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  const mounted = useRef(true);
  const busy = useRef(false);
  const client = getSupabase();
  const queryClient = useQueryClient();
  const needle = search.trim().replace(/[^\p{L}\p{N}@ ._-]/gu, '').slice(0, 100).replace(/_/g, '\\_');
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const query = useQuery({
    queryKey: ['newsletter-subscribers', userId, siteId, status, needle, page],
    queryFn: async ({ signal }) => {
      let request = client.from('pet_newsletter_subscribers').select('id,email,site_id,language,status,consent_at,created_at,unsubscribed_at', { count: 'exact' }).order('created_at', { ascending: false }).order('id').range(page * pageSize, (page + 1) * pageSize - 1);
      if (siteId !== 'all') request = request.eq('site_id', siteId);
      if (status !== 'all') request = request.eq('status', status);
      if (needle) request = request.ilike('email', `%${needle}%`);
      const { data, error, count, status: responseStatus } = await request.abortSignal(signal);
      checkAdminQuery(error, responseStatus);
      return { rows: (data ?? []) as Subscriber[], count: count ?? 0 };
    },
  });
  useEffect(() => { if (query.error instanceof WorkspaceAccessError) onAccessLost(query.error.reason); }, [query.error, onAccessLost]);
  useEffect(() => { if (query.data && !query.isFetching) setPage(current => Math.min(current, Math.max(0, Math.ceil(query.data!.count / pageSize) - 1))); }, [query.dataUpdatedAt, query.isFetching]);
  async function unsubscribe(row: Subscriber) {
    if (busy.current) return;
    busy.current = true; setPending(row.id); setError('');
    try {
      const { data, error, status: responseStatus } = await client.from('pet_newsletter_subscribers').update({ status: 'unsubscribed' }).eq('id', row.id).eq('status', 'active').select('id,status').abortSignal(AbortSignal.timeout(15000)).single();
      checkAdminQuery(error, responseStatus);
      if (data?.status !== 'unsubscribed') throw new Error('Unsubscribe not confirmed');
      await queryClient.invalidateQueries({ queryKey: ['newsletter-subscribers', userId] });
      await queryClient.invalidateQueries({ queryKey: ['gas-dashboard', userId] });
    } catch (error) { if (error instanceof WorkspaceAccessError) onAccessLost(error.reason); else if (mounted.current) setError('Odjave ni bilo mogoče potrditi. Osvežite seznam in poskusite znova.'); }
    finally { busy.current = false; if (mounted.current) setPending(null); }
  }
  async function exportSubscribers() {
    if (exporting) return;
    setExporting(true); setError('');
    try {
      const rows: Subscriber[] = [];
      const snapshot = new Date().toISOString();
      for (let offset = 0; ; offset += 500) {
        let request = client.from('pet_newsletter_subscribers').select('id,email,site_id,language,consent_at,created_at,unsubscribe_token').eq('status', 'active').lte('created_at', snapshot).order('created_at').order('id').range(offset, offset + 499);
        if (siteId !== 'all') request = request.eq('site_id', siteId);
        if (needle) request = request.ilike('email', `%${needle}%`);
        const { data, error, status: responseStatus } = await request.abortSignal(AbortSignal.timeout(15000));
        checkAdminQuery(error, responseStatus);
        if (!mounted.current) return;
        rows.push(...(data ?? []) as Subscriber[]);
        if ((data?.length ?? 0) < 500) break;
      }
      const csv = [['email', 'market', 'language', 'consent_at', 'unsubscribe_url'].map(csvCell).join(',')];
      for (const row of rows) {
        const domain = sites.find(site => site.id === row.site_id)?.domain;
        if (!domain || !row.unsubscribe_token) throw new Error('Missing unsubscribe address');
        csv.push([row.email, row.site_id, row.language, row.consent_at, `https://${domain}/unsubscribe#token=${row.unsubscribe_token}`].map(csvCell).join(','));
      }
      const url = URL.createObjectURL(new Blob(['\uFEFF' + csv.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a'); link.href = url; link.download = `gas-pet-narocniki-${siteId}-${snapshot.slice(0, 10)}.csv`; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { if (error instanceof WorkspaceAccessError) onAccessLost(error.reason); else if (mounted.current) setError('Izvoz ni uspel. Preverite dostop in podatke trgov ter poskusite znova.'); }
    finally { if (mounted.current) setExporting(false); }
  }
  if (query.error instanceof WorkspaceAccessError) return <main className="admin-main"><p role="status">Preverjanje dostopa …</p></main>;
  return <main className="admin-main dashboard-main">
    <div className="admin-page-heading"><div><p className="admin-eyebrow">GAS MINERALI / TEDENSKA PONUDBA</p><h1>Naročniki tedenske ponudbe</h1><p className="admin-muted">Ločene prijave s soglasjem. Posamezen naslov prejme eno ponudbo.</p></div><div className="dashboard-actions"><button className="admin-button" type="button" onClick={() => void exportSubscribers()} disabled={exporting || query.isError || !sites.length}><Download size={17} />{exporting ? 'Priprava izvoza …' : 'Izvozi aktivne'}</button><button className="admin-icon-button" type="button" aria-label="Osveži naročnike" disabled={query.isFetching} onClick={() => void query.refetch()}><RefreshCw size={18} /></button></div></div>
    <aside className="subscriber-sending-note"><Mail size={21} /><p>Pred vsako tedensko ponudbo izvozite svež seznam aktivnih naročnikov za izbrani trg in iskanje. V vsako sporočilo vključite osebno povezavo <strong>unsubscribe_url</strong>. Ponudbo pripravite iz potrjene razpoložljivosti materialov. Ta portal zbira prijave; e-pošte ne pošilja samodejno.</p></aside>
    {error && <p className="admin-error" role="alert">{error}</p>}
    <section className="dashboard-card" aria-label="Seznam naročnikov" aria-busy={query.isFetching}>
      <div className="subscriber-filters"><label className="admin-search"><Search size={17} /><input type="search" aria-label="Iskanje naročnika po e-pošti" placeholder="Poišči e-poštni naslov …" value={search} maxLength={100} onChange={event => { setSearch(event.target.value); setPage(0); }} /></label><label>Status<select value={status} onChange={event => { setStatus(event.target.value); setPage(0); }}><option value="active">Aktivni</option><option value="unsubscribed">Odjavljeni</option><option value="all">Vsi</option></select></label></div>
      {query.isPending ? <div className="admin-empty" role="status">Nalaganje naročnikov …</div> : query.isError ? <div className="admin-empty"><p role="alert">Seznama ni mogoče naložiti.</p><button className="admin-button" type="button" onClick={() => void query.refetch()}>Poskusi znova</button></div> : !query.data.rows.length ? <div className="admin-empty"><Mail size={30} /><h2>Za zdaj ni prijav za izbrane filtre.</h2><p className="admin-muted">Prijave se bodo pojavile po oddaji obrazca na spletni strani.</p></div> : <div className="dashboard-table-wrap"><table className="dashboard-table subscriber-table"><caption className="admin-sr-only">Naročniki tedenske PET ponudbe</caption><thead><tr><th>E-poštni naslov</th><th>Trg / jezik</th><th>Soglasje</th><th>Status</th><th>Upravljanje</th></tr></thead><tbody>{query.data.rows.map(row => <tr key={row.id}><td data-label="E-pošta"><a href={`mailto:${encodeURIComponent(row.email)}`}>{row.email}</a></td><td data-label="Trg / jezik">{sites.find(site => site.id === row.site_id)?.name ?? row.site_id.toUpperCase()} · {row.language.toUpperCase()}</td><td data-label="Soglasje">{date(row.consent_at)}</td><td data-label="Status"><span className={`subscriber-status subscriber-${row.status}`}>{row.status === 'active' ? 'Aktiven' : 'Odjavljen'}</span></td><td data-label="Upravljanje">{row.status === 'active' ? <button className="admin-button" type="button" disabled={pending !== null} aria-label={`Odjavi naročnika ${row.email}`} onClick={() => void unsubscribe(row)}>{pending === row.id ? 'Odjavljamo …' : 'Odjavi'}</button> : <span>{row.unsubscribed_at ? date(row.unsubscribed_at) : '—'}</span>}</td></tr>)}</tbody></table></div>}
      <div className="admin-pagination"><span aria-live="polite">{query.isError ? '—' : query.data?.count ?? '—'} naročnikov · Stran {page + 1}</span><div><button className="admin-icon-button" type="button" aria-label="Prejšnja stran naročnikov" disabled={page === 0 || query.isFetching} onClick={() => setPage(page - 1)}><ChevronLeft size={18} /></button><button className="admin-icon-button" type="button" aria-label="Naslednja stran naročnikov" disabled={query.isFetching || (page + 1) * pageSize >= (query.data?.count ?? 0)} onClick={() => setPage(page + 1)}><ChevronRight size={18} /></button></div></div>
    </section>
  </main>;
}
