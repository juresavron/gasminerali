import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, ArrowUpRight, BarChart3, Download, Inbox, Layers, Mail, RefreshCw, Users } from 'lucide-react';
import { getSupabase } from '../integrations/supabase/client';
import { pageLabels } from '../analytics/model';

export type AdminView = 'overview' | 'analytics' | 'inbox' | 'subscribers';
export type AdminAccessLost = (reason: 'expired' | 'denied') => void;
export class WorkspaceAccessError extends Error {
  constructor(public reason: 'expired' | 'denied') { super('Access not confirmed'); }
}
export function checkAdminQuery(error: { code?: string } | null, status: number) {
  if (status === 401 || error?.code === 'PGRST301') throw new WorkspaceAccessError('expired');
  if (status === 403 || error?.code === '42501') throw new WorkspaceAccessError('denied');
  if (error) throw error;
}
type Summary = {
  totals: { pageViews: number; visitors: number; sessions: number; activeVisitors: number; engagedSessions: number; contactClicks: number; legacyPageViews: number; testInquiries: number; inquiries: number; sellerOffers: number; buyerRequests: number; newSubscribers: number; activeSubscribers: number; unsubscribed: number; openInquiries: number };
  series: Array<{ day: string; views: number; visitors: number; sessions: number }>;
  pages: Array<{ page: string; views: number }>;
  sources: Array<{ source: string; channel: string; views: number; visitors: number }>;
  devices: Array<{ device: string; views: number }>;
  markets: Array<{ site_id: string; views: number; visitors: number; sessions: number }>;
  countries: Array<{ country: string; views: number; visitors: number }>;
  campaigns: Array<{ campaign: string; source: string; views: number; visitors: number }>;
  actions: Array<{ action: string; clicks: number; visitors: number }>;
  latestViewAt: string | null;
  measurementStartedAt: string | null;
};
const sourceLabels: Record<string, string> = { direct: 'Neposredno / neznan vir', search: 'Iskalniki', social: 'Družbena omrežja', email: 'E-pošta', referral: 'Druge spletne strani', internal: 'Notranje povezave', google: 'Google', bing: 'Bing', duckduckgo: 'DuckDuckGo', linkedin: 'LinkedIn', facebook: 'Facebook', instagram: 'Instagram', whatsapp: 'WhatsApp', ai: 'AI pomočniki' };
const actionLabels: Record<string, string> = { seller_open: 'Odprt obrazec za prodajo', buyer_open: 'Odprt obrazec za nakup', whatsapp: 'WhatsApp', email: 'E-pošta', phone: 'Telefon' };
const deviceLabels: Record<string, string> = { mobile: 'Mobilni telefon', tablet: 'Tablica', desktop: 'Namizni računalnik' };
const number = (value: number) => new Intl.NumberFormat('sl-SI').format(value);
const dayLabel = (day: string) => new Intl.DateTimeFormat('sl-SI', { day: 'numeric', month: 'short', timeZone: 'Europe/Ljubljana' }).format(new Date(day + 'T12:00:00Z'));

function TrafficChart({ rows }: { rows: Summary['series'] }) {
  const graphic = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(800);
  useEffect(() => {
    const element = graphic.current;
    if (!element) return;
    const observer = new ResizeObserver(entries => setWidth(Math.max(220, Math.round(entries[0].contentRect.width))));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const maximum = Math.max(1, ...rows.map(row => Number(row.views)));
  const x = (index: number) => 60 + index * (width - 80) / Math.max(1, rows.length - 1);
  const points = rows.map((row, index) => `${x(index)},${180 - Number(row.views) * 145 / maximum}`);
  const visitors = rows.map((row, index) => `${x(index)},${180 - Number(row.visitors) * 145 / maximum}`);
  return <section className="dashboard-card dashboard-chart-card" aria-labelledby="traffic-chart-title">
    <div className="dashboard-card-heading"><div><h2 id="traffic-chart-title">Obiskovalci in ogledi skozi čas</h2><p>Dnevni podatki · časovni pas Ljubljana</p></div><div className="dashboard-legends"><span className="dashboard-legend"><i />Obiskovalci</span><span className="dashboard-legend dashboard-legend-views"><i />Ogledi</span></div></div>
    <svg ref={graphic} className="dashboard-chart" viewBox={`0 0 ${width} 220`} role="img" aria-label="Dnevni obiskovalci in ogledi strani. Natančne vrednosti so v razširljivi tabeli pod grafom.">
      {[0, .5, 1].map(fraction => <g key={fraction}><line x1="60" x2={width - 20} y1={180 - 145 * fraction} y2={180 - 145 * fraction} stroke="#dce5eb" /><text x="50" y={185 - 145 * fraction} textAnchor="end" fill="#586e7c" fontSize="11">{number(Math.round(maximum * fraction))}</text></g>)}
      <path d={`M60,180 L${points.join(' L')} L${width - 20},180 Z`} fill="#e1f1fb" />
      <polyline points={points.join(' ')} fill="none" stroke="#92a6b3" strokeWidth="2" strokeLinejoin="round" />
      <polyline points={visitors.join(' ')} fill="none" stroke="#0077ad" strokeWidth="3" strokeLinejoin="round" />
      {rows.filter((_, index) => index === 0 || index === rows.length - 1 || index === Math.floor(rows.length / 2)).map(row => <text key={row.day} x={x(rows.indexOf(row))} y="210" textAnchor={row === rows[0] ? 'start' : row === rows[rows.length - 1] ? 'end' : 'middle'} fill="#586e7c" fontSize="12">{dayLabel(row.day)}</text>)}
    </svg>
    <details className="dashboard-data"><summary>Prikaži podatke</summary><div className="dashboard-table-wrap"><table className="dashboard-table"><caption className="admin-sr-only">Dnevni obiskovalci, obiski in ogledi</caption><thead><tr><th>Datum</th><th>Obiskovalci</th><th>Obiski</th><th>Ogledi</th></tr></thead><tbody>{rows.map(row => <tr key={row.day}><td>{dayLabel(row.day)}</td><td>{number(Number(row.visitors))}</td><td>{number(Number(row.sessions))}</td><td>{number(Number(row.views))}</td></tr>)}</tbody></table></div></details>
  </section>;
}

function Breakdown({ title, rows }: { title: string; rows: Array<{ label: string; count: number }> }) {
  const max = Math.max(1, ...rows.map(row => row.count));
  return <section className="dashboard-card"><div className="dashboard-card-heading"><h2>{title}</h2></div>{!rows.length ? <p className="dashboard-no-data">Za izbrano obdobje še ni podatkov.</p> : <ul className="dashboard-breakdown">{rows.map(row => <li key={row.label}><div><span>{row.label}</span><strong>{number(row.count)}</strong></div><div className="dashboard-bar" aria-hidden="true"><span style={{ width: `${row.count * 100 / max}%` }} /></div></li>)}</ul>}</section>;
}

export function AnalyticsDashboard({ userId, siteId, detailed, onAccessLost, onNavigate, sites }: {
  userId: string; siteId: string; detailed: boolean; onAccessLost: AdminAccessLost; onNavigate: (view: AdminView) => void; sites: Array<{ id: string; name: string }>;
}) {
  const [days, setDays] = useState(28);
  const data = useQuery({
    queryKey: ['gas-dashboard-v2', userId, siteId, days], staleTime: 30000, refetchInterval: 30000,
    queryFn: async ({ signal }) => {
      const { data: result, error, status } = await getSupabase().rpc('pet_admin_dashboard_v2', { _site_id: siteId === 'all' ? null : siteId, _days: days }).abortSignal(signal);
      checkAdminQuery(error, status);
      if (!result?.totals || !Array.isArray(result.series) || !Array.isArray(result.pages) || !Array.isArray(result.countries) || !Array.isArray(result.actions) || typeof result.totals.visitors !== 'number') throw new Error('Invalid dashboard response');
      return result as Summary;
    },
  });
  useEffect(() => { if (data.error instanceof WorkspaceAccessError) onAccessLost(data.error.reason); }, [data.error, onAccessLost]);
  const heading = detailed ? 'Analitika spletnih strani' : 'Pregled poslovanja';
  const name = (id: string) => sites.find(site => site.id === id)?.name ?? id.toUpperCase();
  const countryName = (id: string) => id === 'unknown' ? 'Država ni znana' : new Intl.DisplayNames(['sl'], { type: 'region' }).of(id) ?? id;
  function exportCsv() {
    if (!data.data) return;
    const report = data.data;
    const rows = [['GAS MINERALI', siteId, String(days) + ' dni', 'Europe/Ljubljana'], ['Datum','Obiskovalci','Obiski','Ogledi'], ...report.series.map(row => [row.day,row.visitors,row.sessions,row.views]), [], ['Trg','Obiskovalci','Obiski','Ogledi'], ...report.markets.map(row => [name(row.site_id),row.visitors,row.sessions,row.views]), [], ['Vir','Kanal','Obiskovalci','Ogledi'], ...report.sources.map(row => [row.source,row.channel,row.visitors,row.views]), [], ['Dejanje','Kliki','Obiskovalci'], ...report.actions.map(row => [actionLabels[row.action] ?? row.action,row.clicks,row.visitors])];
    const csv = '\ufeff' + rows.map(row => row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = `gas-analitika-${siteId}-${days}dni.csv`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  if (data.error instanceof WorkspaceAccessError) return <main className="admin-main"><p role="status">Preverjanje dostopa …</p></main>;
  return <main className="admin-main dashboard-main">
    <div className="admin-page-heading"><div><p className="admin-eyebrow">GAS MINERALI / {detailed ? 'ANALITIKA' : 'PREGLED'}</p><h1>{heading}</h1><p className="admin-muted">{detailed ? 'Promet, povpraševanja in rast tedenske ponudbe.' : 'Kaj se dogaja na vaših trgih in kaj potrebuje vaš odgovor.'}</p></div><div className="dashboard-actions"><div className="dashboard-range"><label htmlFor="dashboard-period">Obdobje</label><select id="dashboard-period" value={days} onChange={event => setDays(Number(event.target.value))}><option value={1}>Danes</option><option value={7}>Zadnjih 7 dni</option><option value={28}>Zadnjih 28 dni</option><option value={90}>Zadnjih 90 dni</option></select></div><button className="admin-button" type="button" onClick={exportCsv} disabled={!data.data}><Download size={16} />Izvozi CSV</button><button className="admin-icon-button" type="button" aria-label="Osveži analitiko" disabled={data.isFetching} onClick={() => void data.refetch()}><RefreshCw size={18} className={data.isFetching ? 'admin-spin' : ''} /></button></div></div>
    {data.isPending ? <div className="dashboard-loading" role="status">Nalaganje pregleda …</div> : data.isError ? <div className="dashboard-card dashboard-query-error" role="alert"><h2>Podatkov trenutno ni mogoče naložiti.</h2><p>Pregleda ne prikazujemo kot praznega, dokler dostop ni potrjen.</p><button type="button" className="admin-button" onClick={() => void data.refetch()}>Poskusi znova</button></div> : <>
      <div className="dashboard-kpis">
        {[{ label: 'Obiskovalci', value: data.data.totals.visitors, hint: 'Različni brskalniki po domeni', icon: Users, view: 'analytics' }, { label: 'Obiski', value: data.data.totals.sessions, hint: 'Nov obisk po 30 minutah neaktivnosti', icon: Layers, view: 'analytics' }, { label: 'Nedavno aktivni', value: data.data.totals.activeVisitors, hint: 'Zabeleženo dejanje v zadnjih 5 minutah', icon: Activity, view: 'analytics' }, { label: 'Ogledi strani', value: data.data.totals.pageViews, hint: `V izbranem obdobju`, icon: BarChart3, view: 'analytics' }, { label: 'Prejeta povpraševanja', value: data.data.totals.inquiries, hint: `${data.data.totals.sellerOffers} ponudb · ${data.data.totals.buyerRequests} potreb kupcev`, icon: Inbox, view: 'inbox' }, { label: 'Nove prijave', value: data.data.totals.newSubscribers, hint: 'Na tedensko ponudbo v obdobju', icon: Mail, view: 'subscribers' }, { label: 'Aktivni naročniki', value: data.data.totals.activeSubscribers, hint: 'Trenutni seznam za pošiljanje', icon: Users, view: 'subscribers' }].map(card => <button className="dashboard-kpi" type="button" key={card.label} onClick={() => onNavigate(card.view as AdminView)}><span className="dashboard-kpi-label"><card.icon size={18} />{card.label}<ArrowUpRight size={15} /></span><strong>{number(card.value)}</strong><span className="dashboard-kpi-hint">{card.hint}</span></button>)}
      </div>
      {!detailed && <section className="dashboard-attention"><div><Inbox size={22} /><div><h2>{number(data.data.totals.openInquiries)} odprtih povpraševanj</h2><p>Preglejte nove ponudbe in odgovorite partnerjem.</p></div></div><button type="button" className="admin-button" onClick={() => onNavigate('inbox')}>Odpri prejeto<ArrowUpRight size={16} /></button></section>}
      <TrafficChart rows={data.data.series} />
      <p className="dashboard-measurement-note">Obiskovalec pomeni en brskalnik na domeno, obisk pa se konča po 30 minutah neaktivnosti. Ista oseba na več napravah ali domenah lahko šteje večkrat. Znani boti, avtomatizirani testi, predogledi in prijavljeni administratorji se izločajo; to ne potrjuje, da je vsak preostali obisk človek. Dnevnih obiskovalcev ne seštevajte za skupno število obdobja.</p>
      <section className="dashboard-quality" aria-label="Kakovost podatkov"><div><strong>Globina obiska</strong><span>{data.data.totals.visitors ? (data.data.totals.pageViews / data.data.totals.visitors).toFixed(1) : '0.0'} ogledov / obiskovalca</span></div><div><strong>Večstranski obiski</strong><span>{number(data.data.totals.engagedSessions)} od {number(data.data.totals.sessions)}</span></div><div><strong>Kontaktni kliki</strong><span>{number(data.data.totals.contactClicks)}</span></div><div><strong>Izločeni testni obrazci</strong><span>{number(data.data.totals.testInquiries)}</span></div></section>
      {data.data.totals.legacyPageViews > 0 && <p className="dashboard-history-note"><strong>Prejšnje merjenje: {number(data.data.totals.legacyPageViews)} ogledov strani.</strong> Stari podatki ne vsebujejo identifikatorjev obiskovalcev in niso vključeni v novo število obiskovalcev ali obiskov. Novo merjenje se začne s to izdajo.</p>}
      {detailed && <><div className="dashboard-two-column"><Breakdown title="Viri · obiskovalci" rows={data.data.sources.map(row => ({ label: (sourceLabels[row.source] ?? row.source) + (row.channel === 'paid' ? ' · plačano' : ''), count: Number(row.visitors) }))} /><Breakdown title="Naprave" rows={data.data.devices.map(row => ({ label: deviceLabels[row.device] ?? row.device, count: Number(row.views) }))} /></div><div className="dashboard-two-column"><Breakdown title="Najbolj obiskane strani" rows={data.data.pages.map(row => ({ label: pageLabels[row.page] ?? row.page, count: Number(row.views) }))} /><Breakdown title="Obiskovalci po trgih" rows={data.data.markets.map(row => ({ label: name(row.site_id), count: Number(row.visitors) }))} /></div><div className="dashboard-two-column"><Breakdown title="Države obiskovalcev" rows={data.data.countries.map(row => ({ label: countryName(row.country), count: Number(row.visitors) }))} /><Breakdown title="Kontakt in obrazci · kliki" rows={data.data.actions.map(row => ({ label: actionLabels[row.action] ?? row.action, count: Number(row.clicks) }))} /></div><div className="dashboard-two-column"><Breakdown title="Kampanje · obiskovalci" rows={data.data.campaigns.map(row => ({ label: row.campaign + ' · ' + (sourceLabels[row.source] ?? row.source), count: Number(row.visitors) }))} /><section className="dashboard-card"><h2>Kako beremo rezultate</h2><p className="dashboard-no-data">Neposredno / neznan vir pomeni, da brskalnik ni posredoval prepoznavnega vira. To lahko vključuje vpisan naslov, zasebne povezave, aplikacije ali avtomatiziran promet. Google se prikaže ob prepoznani Googlovi napotitvi ali oznaki kampanje; plačani kliki so označeni posebej. Ti podatki niso potrjeno število ljudi. </p><p className="dashboard-no-data">Ogledi in kliki kažejo uporabo strani. Oddana povpraševanja in prijave na ponudbo so ločeni poslovni rezultati. Odprt obrazec ali klik na WhatsApp še ne pomeni prejetega povpraševanja.</p></section></div></>}
      <p className="dashboard-freshness">{data.data.latestViewAt ? `Zadnji izmerjeni ogled: ${new Intl.DateTimeFormat('sl-SI', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Ljubljana' }).format(new Date(data.data.latestViewAt))}` : 'Ogledi bodo prikazani, ko obišče stran prvi obiskovalec z omogočenimi meritvami.'}</p>
    </>}
  </main>;
}
