import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Session } from '@supabase/supabase-js'
import { ArrowLeft, ArrowUpRight, Building2, Check, ChevronLeft, ChevronRight, Inbox, LoaderCircle, LockKeyhole, LogOut, RefreshCw, Search, ShieldCheck, X } from 'lucide-react'
import { getSupabase, isSupabaseConfigured } from './integrations/supabase/client'
import { GasMark } from './components/Brand'
import './admin.css'

type Inquiry = {
  id: string; site_id: string; role: 'sell' | 'buy'; company: string
  contact_name: string; email: string; country: string; material: string
  quantity_tonnes: number; frequency: 'one-off' | 'recurring' | 'to-confirm'; location: string; timing: string
  color: string; application: string; notes: string
  language: string; status: 'new' | 'contacted' | 'closed'; created_at: string; updated_at: string
}
type Site = { id: string; name: string; domain: string | null }
type Filters = { site: string; role: string; status: string; search: string; page: number }
type AccessFailure = 'expired' | 'denied'
const pageSize = 25
const statusLabels = { new: 'Novo', contacted: 'V obravnavi', closed: 'Zaključeno' }
const frequencyLabels = { 'one-off': 'Enkratna pošiljka', recurring: 'Redno sodelovanje', 'to-confirm': 'Po dogovoru' }
const materials: Record<string, string> = { flakes: 'PET kosmiči', regrind: 'Mlete predoblike', preforms: 'PET predoblike' }
const applications: Record<string, string> = { strapping: 'Povezovalni trakovi', film: 'Folija', bottler: 'Polnilnica', 'preform-manufacturer': 'Proizvajalec predoblik', processor: 'Predelovalec', other: 'Drugo' }
const formatDate = (value: string) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Datum ni na voljo' : date.toLocaleString('sl-SI', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Ljubljana' })
}

class AdminAccessError extends Error {
  constructor(public reason: AccessFailure) { super('Admin access could not be confirmed') }
}

function throwQueryError(error: { code?: string } | null, status: number) {
  if (status === 401 || error?.code === 'PGRST301') throw new AdminAccessError('expired')
  if (status === 403 || error?.code === '42501') throw new AdminAccessError('denied')
  if (error) throw error
}

export default function Admin() {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        gcTime: 0,
        retry: (failures, error) => !(error instanceof AdminAccessError) && failures < 1,
        refetchOnWindowFocus: false,
      },
    },
  }))
  useEffect(() => () => queryClient.clear(), [queryClient])
  return <QueryClientProvider client={queryClient}><AdminGate /></QueryClientProvider>
}

function AdminBrand() {
  return <a href="/" className="admin-brand"><GasMark className="admin-brand-mark" /><span>GAS MINERALI<small>POSLOVNI PORTAL</small></span></a>
}

function AdminGate() {
  const configured = isSupabaseConfigured()
  const [session, setSession] = useState<Session | null>(null)
  const sessionRef = useRef<Session | null>(null)
  const [checking, setChecking] = useState(configured)
  const [access, setAccess] = useState<{ userId: string; token: string } | null>(null)
  const [roleState, setRoleState] = useState<'idle' | 'checking' | 'allowed' | 'denied' | 'error'>('idle')
  const [authError, setAuthError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)
  const signedOutRef = useRef(false)
  const authRevision = useRef(0)
  const mounted = useRef(true)
  const queryClient = useQueryClient()

  const clearContacts = useCallback(() => {
    void queryClient.cancelQueries()
    queryClient.clear()
  }, [queryClient])

  const receiveSession = useCallback((next: Session | null) => {
    if (signedOutRef.current && next) return
    const previous = sessionRef.current
    setChecking(false)
    if (previous?.user.id === next?.user.id && previous?.access_token === next?.access_token) return
    sessionRef.current = next
    setSession(next)
    if (!next) { setPassword(''); setEmail('') }
    setAccess(null)
    setRoleState(next ? 'checking' : 'idle')
    setAuthError('')
    clearContacts()
  }, [clearContacts])

  const loseAccess = useCallback((reason: AccessFailure) => {
    clearContacts()
    setAccess(null)
    if (reason === 'expired') {
      signedOutRef.current = true
      sessionRef.current = null
      setSession(null)
      setRoleState('idle')
      setAuthError('Seja je potekla. Za ponovni dostop se prijavite.')
      void Promise.resolve().then(() => getSupabase().auth.signOut({ scope: 'local' })).catch(() => undefined)
    } else {
      setRoleState('error')
      setAuthError('Dostopa do povpraševanj ni mogoče potrditi. Podatki so skriti; znova preverite dostop.')
    }
  }, [clearContacts])

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  useEffect(() => {
    if (!configured) return
    let active = true
    let events = 0
    let client: ReturnType<typeof getSupabase>
    let subscription: { unsubscribe: () => void }
    try {
      client = getSupabase()
      const { data } = client.auth.onAuthStateChange((_event, next) => {
        events++
        authRevision.current++
        if (active) receiveSession(next)
      })
      subscription = data.subscription
    } catch {
      setChecking(false)
      setAuthError('Prijavne povezave ni mogoče vzpostaviti. Preverite nastavitve brskalnika in poskusite znova.')
      return
    }
    const initialEvents = events
    void client.auth.getSession().then(({ data: result, error }) => {
      if (!active || events !== initialEvents) return
      receiveSession(error ? null : result.session)
      if (error) setAuthError('Prijave ni mogoče preveriti. Poskusite znova.')
    }).catch(() => {
      if (active && events === initialEvents) {
        receiveSession(null)
        setAuthError('Prijave ni mogoče preveriti. Poskusite znova.')
      }
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [configured, receiveSession])

  useEffect(() => {
    if (!session) return
    let active = true
    const controller = new AbortController()
    const userId = session.user.id
    const token = session.access_token
    setAccess(null)
    setRoleState('checking')
    setAuthError('')
    clearContacts()
    void (async () => {
      const { data, error, status } = await getSupabase().from('user_roles').select('role').eq('user_id', userId).abortSignal(controller.signal)
      if (!active || sessionRef.current?.access_token !== token || sessionRef.current?.user.id !== userId) return
      throwQueryError(error, status)
      const allowed = (data ?? []).some(entry => entry.role === 'admin')
      setAccess(allowed ? { userId, token } : null)
      setRoleState(allowed ? 'allowed' : 'denied')
    })().catch(error => {
      if (active && !controller.signal.aborted) {
        if (error instanceof AdminAccessError && error.reason === 'expired') { loseAccess('expired'); return }
        setAccess(null)
        setRoleState('error')
        setAuthError('Pravic dostopa ni mogoče preveriti. Preverite povezavo in poskusite znova.')
      }
    })
    return () => { active = false; controller.abort() }
  }, [session?.user.id, session?.access_token, attempt, clearContacts, loseAccess])

  useEffect(() => {
    const recheck = () => {
      if (sessionRef.current && !pendingRef.current) {
        setAccess(null)
        setRoleState('checking')
        clearContacts()
        setAttempt(value => value + 1)
      }
    }
    window.addEventListener('focus', recheck)
    return () => window.removeEventListener('focus', recheck)
  }, [clearContacts])



  async function logout() {
    if (pendingRef.current) return
    pendingRef.current = true
    signedOutRef.current = true
    sessionRef.current = null
    setPending(true)
    setSession(null)
    setAccess(null)
    setRoleState('idle')
    setAuthError('')
    setPassword('')
    setEmail('')
    clearContacts()
    try {
      const { error } = await getSupabase().auth.signOut({ scope: 'local' })
      if (error) throw error
    } catch {
      if (mounted.current) setAuthError('Podatki portala so skriti. Oddaljene odjave ni bilo mogoče potrditi; preverite povezavo.')
    } finally {
      pendingRef.current = false
      if (mounted.current) setPending(false)
    }
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pendingRef.current) return
    pendingRef.current = true
    signedOutRef.current = false
    setPending(true)
    setAuthError('')
    const revision = authRevision.current
    try {
      const { data, error } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password })
      if (!mounted.current) return
      setPassword('')
      const matchesCurrent = data.session && sessionRef.current?.user.id === data.session.user.id && sessionRef.current.access_token === data.session.access_token
      if (authRevision.current !== revision && !matchesCurrent) return
      if (error) {
        setAuthError(/rate|too many/i.test(error.message) ? 'Preveč poskusov. Počakajte in poskusite znova.' : 'Prijava ni uspela. Preverite e-naslov in geslo.')
        return
      }
      if (!data.session) throw new Error('Missing session')
      setEmail('')
      receiveSession(data.session)
    } catch {
      if (mounted.current) {
        setPassword('')
        if (authRevision.current === revision) setAuthError('Povezava ni uspela. Poskusite znova.')
      }
    } finally {
      pendingRef.current = false
      if (mounted.current) setPending(false)
    }
  }

  const allowed = session && access?.userId === session.user.id && access.token === session.access_token && roleState === 'allowed'
  if (checking || roleState === 'checking') return <main className="admin-shell admin-auth-shell"><div className="admin-loading" role="status"><LoaderCircle className="admin-spin" aria-hidden="true" /> Preverjanje dostopa …</div></main>
  if (allowed) return <AdminInbox key={session.user.id} userId={session.user.id} email={session.user.email ?? ''} onLogout={logout} logoutPending={pending} authError={authError} onAccessLost={loseAccess} />
  return <main className="admin-shell admin-auth-shell"><div className="admin-auth-card">
    <AdminBrand />
    <div className="admin-auth-icon" aria-hidden="true"><LockKeyhole size={23} /></div>
    <p className="admin-eyebrow">SAMO ZA POOBLAŠČENO EKIPO</p>
    <h1>{!configured ? 'Portal še ni povezan.' : session ? roleState === 'error' ? 'Dostopa ni mogoče potrditi.' : 'Dostop za skrbnike.' : 'Dobrodošli nazaj.'}</h1>
    <p className="admin-muted">{!configured ? 'Za uporabo portala je treba povezati poslovno zbirko in urediti skrbniški račun.' : session ? roleState === 'error' ? 'Preverite povezavo in znova preverite pravice svojega računa.' : 'Ta račun nima skrbniških pravic za Gas Minerali.' : 'Prijavite se za pregled ponudb in povpraševanj z vseh trgov.'}</p>
    {!configured ? <div className="admin-setup-note"><ShieldCheck size={20} aria-hidden="true" /><span>V tej različici ni privzetega gesla ali javnega dostopa do kontaktnih podatkov.</span></div> : session ? <div className="admin-auth-actions"><button className="admin-button admin-button-primary" type="button" onClick={() => setAttempt(value => value + 1)} disabled={pending}>Preveri dostop</button><button className="admin-button" type="button" onClick={logout} disabled={pending}>Odjava</button></div> : <form onSubmit={login} className="admin-login-form" aria-busy={pending}>
      <label>E-naslov<input type="email" required autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} disabled={pending} maxLength={254} /></label>
      <label>Geslo<input type="password" required autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} disabled={pending} /></label>
      <button type="submit" className="admin-button admin-button-primary" disabled={pending} aria-live="polite">{pending ? <LoaderCircle className="admin-spin" size={18} aria-hidden="true" /> : <ArrowUpRight size={18} aria-hidden="true" />}{pending ? signedOutRef.current ? 'Odjavljanje …' : 'Prijavljanje …' : 'Prijava v portal'}</button>
    </form>}
    {authError && <p className="admin-error" role="alert">{authError}</p>}
    <a className="admin-back" href="/"><ArrowLeft size={16} aria-hidden="true" /> Nazaj na spletno stran</a>
  </div></main>
}

function AdminInbox({ userId, email, onLogout, logoutPending, authError, onAccessLost }: {
  userId: string; email: string; onLogout: () => Promise<void>; logoutPending: boolean; authError: string
  onAccessLost: (reason: AccessFailure) => void
}) {
  const queryClient = useQueryClient()
  const client = getSupabase()
  const [filters, setFilters] = useState<Filters>({ site: 'all', role: 'all', status: 'all', search: '', page: 0 })
  const { site, role, status, search, page } = filters
  const [selected, setSelected] = useState<Inquiry | null>(null)
  const selectedRef = useRef<Inquiry | null>(null)
  const selectionVersion = useRef(0)
  const lastTrigger = useRef<HTMLButtonElement | null>(null)
  const detailHeading = useRef<HTMLHeadingElement>(null)
  const [savingId, setSavingId] = useState<string | null>(null)
  const saving = savingId !== null
  const savingRef = useRef(false)
  const [updateError, setUpdateError] = useState('')
  const [saved, setSaved] = useState(false)
  const mounted = useRef(true)
  const mutationController = useRef<AbortController | null>(null)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; mutationController.current?.abort(); selectedRef.current = null; lastTrigger.current = null }
  }, [])

  const sitesQuery = useQuery({
    queryKey: ['admin-sites', userId],
    queryFn: async ({ signal }) => {
      const { data, error, status: responseStatus } = await client.from('sites').select('id,name,domain').order('name').abortSignal(signal)
      throwQueryError(error, responseStatus)
      return (data ?? []) as Site[]
    },
  })
  const inbox = useQuery({
    queryKey: ['admin-inquiries', userId, site, role, status, search, page],
    queryFn: async ({ signal }) => {
      let query = client.from('pet_inquiries').select('*', { count: 'exact' }).order('created_at', { ascending: false }).order('id').range(page * pageSize, page * pageSize + pageSize - 1)
      if (site !== 'all') query = query.eq('site_id', site)
      if (role !== 'all') query = query.eq('role', role)
      if (status !== 'all') query = query.eq('status', status)
      const needle = search.trim().replace(/[^\p{L}\p{N}@ ._-]/gu, '').slice(0, 100).replace(/_/g, '\\_')
      if (needle) query = query.or(`company.ilike.%${needle}%,email.ilike.%${needle}%,contact_name.ilike.%${needle}%`)
      const { data, error, count, status: responseStatus } = await query.abortSignal(signal)
      throwQueryError(error, responseStatus)
      return { rows: (data ?? []) as Inquiry[], count: count ?? 0 }
    },
  })
  const accessError = inbox.error instanceof AdminAccessError ? inbox.error : sitesQuery.error instanceof AdminAccessError ? sitesQuery.error : null

  useEffect(() => { if (accessError) onAccessLost(accessError.reason) }, [accessError, onAccessLost])
  useEffect(() => {
    if (inbox.isError) {
      selectedRef.current = null
      lastTrigger.current = null
      setSelected(null)
      setSaved(false)
      selectionVersion.current++
    }
    if (!inbox.data || inbox.isFetching) return
    const maxPage = Math.max(0, Math.ceil(inbox.data.count / pageSize) - 1)
    if (page > maxPage) setFilters(current => ({ ...current, page: maxPage }))
    const current = selectedRef.current
    if (current) {
      const fresh = inbox.data.rows.find(row => row.id === current.id) ?? null
      selectedRef.current = fresh
      setSelected(fresh)
      if (!fresh) { lastTrigger.current = null; selectionVersion.current++; setSaved(false); setUpdateError('') }
    }
  }, [inbox.dataUpdatedAt, inbox.isError, inbox.isFetching, page])

  function clearSelection(restoreFocus = false) {
    selectionVersion.current++
    selectedRef.current = null
    setSelected(null)
    setUpdateError('')
    setSaved(false)
    const trigger = lastTrigger.current
    lastTrigger.current = null
    if (restoreFocus && trigger?.isConnected) trigger.focus()
  }

  function changeFilter(key: Exclude<keyof Filters, 'page'>, value: string) {
    clearSelection()
    setFilters(current => ({ ...current, [key]: value, page: 0 }))
  }

  function openInquiry(row: Inquiry, trigger: HTMLButtonElement) {
    selectionVersion.current++
    selectedRef.current = row
    lastTrigger.current = trigger
    setSelected(row)
    setUpdateError('')
    setSaved(false)
    window.requestAnimationFrame(() => {
      detailHeading.current?.focus({ preventScroll: true })
      detailHeading.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    })
  }

  function changePage(next: number) {
    clearSelection()
    setFilters(current => ({ ...current, page: Math.max(0, next) }))
  }

  async function updateStatus(next: Inquiry['status']) {
    const current = selectedRef.current
    if (!current || savingRef.current || next === current.status || !(next in statusLabels)) return
    const version = selectionVersion.current
    const controller = new AbortController()
    mutationController.current = controller
    savingRef.current = true
    setSavingId(current.id)
    setSaved(false)
    setUpdateError('')
    try {
      const { data, error, status: responseStatus } = await client.from('pet_inquiries').update({ status: next }).eq('id', current.id).eq('updated_at', current.updated_at).select('*').abortSignal(controller.signal).single()
      throwQueryError(error, responseStatus)
      if (!data || data.id !== current.id || data.status !== next) throw new Error('Status update not confirmed')
      if (!mounted.current) return
      if (selectionVersion.current === version && selectedRef.current?.id === current.id) {
        selectedRef.current = data as Inquiry
        setSelected(data as Inquiry)
        setSaved(true)
      }
      await queryClient.invalidateQueries({ queryKey: ['admin-inquiries', userId] })
    } catch (error) {
      if (!mounted.current || controller.signal.aborted) return
      if (error instanceof AdminAccessError) { onAccessLost(error.reason); return }
      if (selectionVersion.current === version && selectedRef.current?.id === current.id) setUpdateError('Spremembe ni bilo mogoče potrditi. Osvežite seznam in preverite status.')
    } finally {
      savingRef.current = false
      mutationController.current = null
      if (mounted.current) setSavingId(null)
    }
  }

  const siteName = (id: string) => sitesQuery.data?.find(entry => entry.id === id)?.name ?? id.toUpperCase()
  const pageCount = Math.max(1, Math.ceil((inbox.data?.count ?? 0) / pageSize))
  if (accessError) return <main className="admin-shell admin-auth-shell"><div className="admin-loading" role="status">Preverjanje dostopa …</div></main>

  return <div className="admin-shell">
    <header className="admin-topbar"><AdminBrand /><div className="admin-topbar-right"><span>{email}</span><button type="button" className="admin-icon-button" onClick={onLogout} disabled={logoutPending} aria-label="Odjava"><LogOut size={19} aria-hidden="true" /></button></div></header>
    <div className="admin-workspace">
      <aside className="admin-sidebar"><span className="admin-sidebar-caption">DELOVNI PROSTOR</span><div className="admin-sidebar-active"><Inbox size={19} aria-hidden="true" /> Prejeto</div><div className="admin-network-note">Ena ekipa. Vsi trgi.<small>Ponudbe in povpraševanja na enem mestu.</small></div><a href="/" className="admin-back"><ArrowLeft size={15} aria-hidden="true" /> Spletna stran</a></aside>
      <main className="admin-main">
        {authError && <p className="admin-error" role="alert">{authError}</p>}
        <div className="admin-page-heading"><div><p className="admin-eyebrow">GAS MINERALI / PREJETO</p><h1>Prejete ponudbe in povpraševanja</h1><p className="admin-muted">Ponudbe prodajalcev in potrebe kupcev z vseh lokalnih strani.</p></div><button type="button" className="admin-button" onClick={() => { void inbox.refetch(); void sitesQuery.refetch() }} disabled={inbox.isFetching} aria-label="Osveži seznam povpraševanj"><RefreshCw size={16} className={inbox.isFetching ? 'admin-spin' : ''} aria-hidden="true" /> Osveži</button></div>
        <section className="admin-inbox-card" aria-label="Ponudbe in povpraševanja" aria-busy={inbox.isFetching}>
          <div className="admin-inbox-heading"><h2><Inbox size={20} aria-hidden="true" /> Prejeto</h2><span aria-live="polite" aria-atomic="true">{inbox.isError ? '—' : inbox.data?.count ?? '—'} rezultatov</span></div>
          <div className="admin-filters">
            <div className="admin-filter-field admin-filter-search"><span className="admin-filter-label">Iskanje</span><label className="admin-search"><Search size={17} aria-hidden="true" /><input type="search" aria-label="Iskanje po podjetju, kontaktu ali e-naslovu" placeholder="Podjetje, kontakt ali e-naslov …" maxLength={100} value={search} onChange={event => changeFilter('search', event.target.value)} /></label></div>
            <div className="admin-filter-field"><label htmlFor="admin-site">Trg</label><select id="admin-site" value={site} onChange={event => changeFilter('site', event.target.value)}><option value="all">Vsi trgi</option>{sitesQuery.data?.map(entry => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></div>
            <div className="admin-filter-field"><label htmlFor="admin-role">Vrsta partnerja</label><select id="admin-role" value={role} onChange={event => changeFilter('role', event.target.value)}><option value="all">Vsi partnerji</option><option value="sell">Prodajalci</option><option value="buy">Kupci</option></select></div>
            <div className="admin-filter-field"><label htmlFor="admin-status">Status</label><select id="admin-status" value={status} onChange={event => changeFilter('status', event.target.value)}><option value="all">Vsi statusi</option>{Object.entries(statusLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></div>
          </div>
          {sitesQuery.isError && <div className="admin-error" role="alert">Seznama trgov ni mogoče naložiti. <button type="button" onClick={() => void sitesQuery.refetch()}>Poskusi znova</button></div>}
          {inbox.isPending ? <div className="admin-empty" role="status"><LoaderCircle className="admin-spin" aria-hidden="true" /> Nalaganje prejetih povpraševanj …</div> : inbox.isError ? <div className="admin-empty"><p className="admin-error" role="alert">Prejetih povpraševanj ni mogoče naložiti.</p><button type="button" className="admin-button" onClick={() => void inbox.refetch()}>Poskusi znova</button></div> : !inbox.data.rows.length ? <div className="admin-empty"><div className="admin-empty-icon"><Inbox size={30} aria-hidden="true" /></div><h3>Za zdaj brez rezultatov.</h3><p className="admin-muted">{search || site !== 'all' || status !== 'all' || role !== 'all' ? 'Poskusite z drugimi filtri.' : 'Tu se bodo pojavile oddane ponudbe in povpraševanja.'}</p></div> : <div className="admin-table-wrap" role="region" aria-label="Pregled prejetih ponudb in povpraševanj" tabIndex={0}><table className="admin-table"><caption className="admin-sr-only">Ponudbe in povpraševanja za izbrane filtre</caption><thead><tr><th scope="col">Podjetje / partner</th><th scope="col">Material</th><th scope="col">Količina</th><th scope="col">Trg</th><th scope="col">Status</th><th scope="col"><span className="admin-sr-only">Podrobnosti</span></th></tr></thead><tbody>{inbox.data.rows.map(row => <tr key={row.id} className={selected?.id === row.id ? 'admin-selected-row' : ''}><td><button type="button" className="admin-company-button" title={row.company} onClick={event => openInquiry(row, event.currentTarget)}>{row.company}</button><small>{row.role === 'sell' ? 'Prodajalec' : 'Kupec'} · {formatDate(row.created_at)}</small></td><td>{materials[row.material] ?? row.material}<small>{row.color}</small></td><td>{new Intl.NumberFormat('sl-SI').format(Number(row.quantity_tonnes))} t<small>{frequencyLabels[row.frequency]}</small></td><td>{siteName(row.site_id)}<small>Partner: {row.country}</small></td><td><span className={`admin-status admin-status-${row.status}`}>{statusLabels[row.status]}</span></td><td><button type="button" className="admin-icon-button" aria-label={`Odpri povpraševanje: ${row.company}`} onClick={event => openInquiry(row, event.currentTarget)}><ArrowUpRight size={18} aria-hidden="true" /></button></td></tr>)}</tbody></table></div>}
          <div className="admin-pagination"><span aria-live="polite">Stran {Math.min(page + 1, pageCount)} od {pageCount}</span><div><button type="button" className="admin-icon-button" aria-label="Prejšnja stran" disabled={page === 0 || inbox.isFetching} onClick={() => changePage(page - 1)}><ChevronLeft size={18} aria-hidden="true" /></button><button type="button" className="admin-icon-button" aria-label="Naslednja stran" disabled={inbox.isFetching || (page + 1) * pageSize >= (inbox.data?.count ?? 0)} onClick={() => changePage(page + 1)}><ChevronRight size={18} aria-hidden="true" /></button></div></div>
        </section>
        {selected && !inbox.isError && <section className="admin-detail" aria-labelledby="admin-detail-title"><div className="admin-detail-heading"><div><p className="admin-eyebrow">{selected.role === 'sell' ? 'PONUDBA MATERIALA' : 'POVPRAŠEVANJE PO MATERIALU'} · {siteName(selected.site_id)}</p><h2 id="admin-detail-title" ref={detailHeading} tabIndex={-1}><Building2 size={24} aria-hidden="true" /><span className="admin-detail-company">{selected.company}</span></h2></div><button type="button" className="admin-icon-button" aria-label="Zapri podrobnosti" onClick={() => clearSelection(true)}><X size={20} aria-hidden="true" /></button></div>
          <dl className="admin-detail-grid"><div><dt>Kontaktna oseba</dt><dd>{selected.contact_name}</dd></div><div><dt>E-naslov</dt><dd><a href={`mailto:${encodeURIComponent(selected.email)}`}>{selected.email}</a></dd></div><div><dt>Država partnerja</dt><dd>{selected.country}</dd></div><div><dt>Material / barva</dt><dd>{materials[selected.material] ?? selected.material} · {selected.color}</dd></div><div><dt>Količina</dt><dd>{new Intl.NumberFormat('sl-SI').format(Number(selected.quantity_tonnes))} t · {frequencyLabels[selected.frequency]}</dd></div><div><dt>{selected.role === 'sell' ? 'Izvor materiala' : 'Namen uporabe'}</dt><dd>{applications[selected.application] ?? selected.application}</dd></div><div><dt>{selected.role === 'sell' ? 'Lokacija naklada' : 'Lokacija dostave'}</dt><dd>{selected.location || 'Ni navedena'}</dd></div><div><dt>{selected.role === 'sell' ? 'Razpoložljivost' : 'Želeni termin'}</dt><dd>{selected.timing || 'Ni naveden'}</dd></div></dl>
          {selected.notes && <div className="admin-notes"><h3>Dodatne informacije</h3><p>{selected.notes}</p></div>}
          <div className="admin-detail-footer"><label>Status obravnave<select value={selected.status} disabled={saving} onChange={event => void updateStatus(event.target.value as Inquiry['status'])}>{Object.entries(statusLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></label><span className="admin-muted" role="status" aria-live="polite">{savingId === selected.id ? <><LoaderCircle className="admin-spin" size={15} aria-hidden="true" /> Shranjevanje …</> : saved ? <><Check size={15} aria-hidden="true" /> Sprememba je shranjena.</> : <>Zadnja sprememba · {formatDate(selected.updated_at)}</>}</span></div>
          {updateError && <p className="admin-error" role="alert">{updateError}</p>}
          <small className="admin-reference">Referenca: {selected.id}</small>
        </section>}
      </main>
    </div>
  </div>
}
