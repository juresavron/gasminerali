import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowUpRight, BarChart3, Inbox, LayoutDashboard, LogOut, Mail, Menu, X } from 'lucide-react';
import { getSupabase } from '../integrations/supabase/client';
import { GasMark } from '../components/Brand';
import { acquireOverlayLock } from '../lib/overlay-lock';
import { AnalyticsDashboard, checkAdminQuery, WorkspaceAccessError, type AdminView, type AdminAccessLost } from './AnalyticsDashboard';
import { NewsletterSubscribers } from './NewsletterSubscribers';
import './workspace.css';
import { INTERNAL_KEY } from '../analytics/client';

const navigation = [
  { id: 'overview', label: 'Pregled', icon: LayoutDashboard }, { id: 'analytics', label: 'Analitika', icon: BarChart3 },
  { id: 'inbox', label: 'Prejeto', icon: Inbox }, { id: 'subscribers', label: 'Tedenska ponudba', icon: Mail },
] as const;
const hashView = (): AdminView => {
  const value = typeof window === 'undefined' ? '' : window.location.hash.slice(1);
  return navigation.some(item => item.id === value) ? value as AdminView : 'overview';
};

export function AdminWorkspace({ userId, email, onLogout, logoutPending, authError, onAccessLost, renderInbox }: {
  userId: string; email: string; onLogout: () => Promise<void>; logoutPending: boolean; authError: string;
  onAccessLost: AdminAccessLost; renderInbox: (siteId: string) => ReactNode;
}) {
  useEffect(() => { try { localStorage.setItem(INTERNAL_KEY, '1'); } catch { /* Signed-in traffic is excluded by the tracker too. */ } }, []);
  const [view, setView] = useState<AdminView>(hashView);
  const [siteId, setSiteId] = useState('all');
  const [menuOpen, setMenuOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const sites = useQuery({
    queryKey: ['admin-sites', userId],
    queryFn: async ({ signal }) => {
      const { data, error, status } = await getSupabase().from('sites').select('id,name,domain').order('name').abortSignal(signal);
      checkAdminQuery(error, status);
      return (data ?? []) as Array<{ id: string; name: string; domain: string | null }>;
    },
  });
  useEffect(() => { if (sites.error instanceof WorkspaceAccessError) onAccessLost(sites.error.reason); }, [sites.error, onAccessLost]);
  useEffect(() => { const read = () => { setView(hashView()); setMenuOpen(false); }; window.addEventListener('hashchange', read); window.addEventListener('popstate', read); return () => { window.removeEventListener('hashchange', read); window.removeEventListener('popstate', read); }; }, []);
  useEffect(() => {
    const current = dialog.current;
    if (!menuOpen || !current) { if (current?.open) current.close(); return; }
    current.showModal();
    const release = acquireOverlayLock();
    return () => { if (current.open) current.close(); release(); };
  }, [menuOpen]);
  function navigate(next: AdminView) {
    if (next !== view) window.history.pushState(null, '', '#' + next);
    setView(next); setMenuOpen(false);
    requestAnimationFrame(() => { content.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'instant' }); });
  }
  const links = <><span className="workspace-group-label">DELOVNI PROSTOR</span><nav aria-label="Navigacija poslovnega portala">{navigation.map(item => <button key={item.id} className={'workspace-nav-button' + (view === item.id ? ' is-active' : '')} type="button" aria-current={view === item.id ? 'page' : undefined} onClick={() => navigate(item.id)}><item.icon size={19} aria-hidden="true" />{item.label}</button>)}</nav><span className="workspace-group-label workspace-tools-label">SPLETNE STRANI</span><a className="workspace-nav-button" href="/"><ArrowUpRight size={18} aria-hidden="true" />Odpri spletno stran</a><a className="workspace-nav-button" href="/blog"><ArrowUpRight size={18} aria-hidden="true" />Objavljeni članki</a></>;
  return <div className="admin-shell workspace-shell">
    <aside className="workspace-sidebar"><a className="workspace-brand" href="/"><GasMark /><span>GAS MINERALI<small>Poslovni portal</small></span></a>{links}<div className="workspace-account"><span className="workspace-avatar" aria-hidden="true">GM</span><div><strong>Administrator</strong><span>{email}</span></div><button className="admin-icon-button" type="button" aria-label="Odjava" onClick={onLogout} disabled={logoutPending}><LogOut size={18} /></button></div></aside>
    <div className="workspace-body"><header className="workspace-topbar"><div className="workspace-breadcrumb"><button className="admin-icon-button workspace-menu-toggle" type="button" aria-label="Odpri meni portala" aria-expanded={menuOpen} aria-controls="workspace-mobile-menu" onClick={() => setMenuOpen(true)}><Menu size={21} /></button><span>Portal</span><span aria-hidden="true">/</span><strong>{navigation.find(item => item.id === view)?.label}</strong></div><div className="workspace-market"><span className="workspace-market-dot" aria-hidden="true" /><label className="admin-sr-only" htmlFor="workspace-market">Izberi trg</label><select id="workspace-market" value={siteId} onChange={event => setSiteId(event.target.value)} disabled={sites.isPending || sites.isError}><option value="all">{sites.isError ? 'Trgi niso na voljo' : 'Vsi trgi'}</option>{sites.data?.filter(site => site.domain).map(site => <option value={site.id} key={site.id}>{site.name}</option>)}</select></div><button className="admin-icon-button workspace-mobile-logout" type="button" aria-label="Odjava" onClick={onLogout} disabled={logoutPending}><LogOut size={18} /></button></header>
      <div id="workspace-content" ref={content} tabIndex={-1} className="workspace-content">
        {authError && <p className="admin-error workspace-notice" role="alert">{authError}</p>}
        {sites.isError && !(sites.error instanceof WorkspaceAccessError) && <p className="admin-error workspace-notice" role="alert">Trgov ni mogoče naložiti. <button type="button" onClick={() => void sites.refetch()}>Poskusi znova</button></p>}
        {(view === 'overview' || view === 'analytics') && <AnalyticsDashboard key={view} userId={userId} siteId={siteId} detailed={view === 'analytics'} sites={sites.data ?? []} onAccessLost={onAccessLost} onNavigate={navigate} />}
        {view === 'inbox' && renderInbox(siteId)}
        {view === 'subscribers' && <NewsletterSubscribers key={siteId} userId={userId} siteId={siteId} sites={sites.data ?? []} onAccessLost={onAccessLost} />}
      </div>
    </div>
    <dialog className="workspace-mobile-menu" id="workspace-mobile-menu" ref={dialog} onCancel={() => setMenuOpen(false)} onClose={() => setMenuOpen(false)} aria-labelledby="workspace-menu-title"><div className="workspace-mobile-menu-heading"><h2 id="workspace-menu-title">GAS MINERALI</h2><button className="admin-icon-button" type="button" aria-label="Zapri meni portala" onClick={() => setMenuOpen(false)} autoFocus><X size={21} /></button></div>{links}<a className="workspace-mobile-back" href="/"><ArrowLeft size={16} />Spletna stran</a></dialog>
  </div>;
}
