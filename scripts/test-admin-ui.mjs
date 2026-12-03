/**
 * Frontend-only admin regressions against a running Vite development server.
 * ADMIN_TEST_BASE_URL (or UI_BASE_URL / SMOKE_BASE_URL) defaults to
 * http://localhost:3000. The local Supabase
 * client module is replaced in the browser; no hosted auth or data is used.
 * Database authorization is covered separately by test:db.
 */
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { auditScreenshot } from './audit-screenshot.mjs'

const base = process.env.ADMIN_TEST_BASE_URL || process.env.UI_BASE_URL || process.env.SMOKE_BASE_URL || 'http://localhost:3000'

function installMock() {
  const config = window.__adminMockConfig || {}
  const callbacks = new Set()
  const sessionFor = id => id ? { access_token: `fake-token-${id}`, refresh_token: `fake-refresh-${id}`, user: { id, email: `${id}@example.invalid` } } : null
  const rows = Array.from({ length: 52 }, (_, i) => ({
    id: `inquiry-${String(i).padStart(3, '0')}`, site_id: i % 2 ? 'it' : 'si', role: i % 2 ? 'buy' : 'sell',
    company: `Firma ${String(i).padStart(2, '0')}`, contact_name: `Kontakt ${i}`, email: `contact${i}@example.invalid`,
    country: i % 2 ? 'IT' : 'SI', material: i === 0 ? 'preforms' : i % 2 ? 'regrind' : 'flakes', quantity_tonnes: 24,
    frequency: 'one-off', location: 'Trieste', timing: 'Next week', color: 'clear', application: i % 2 ? 'film' : 'bottler',
    notes: 'Isolated browser test data', language: 'sl', status: 'new', created_at: '2026-11-27T12:00:00Z', updated_at: '2026-11-27T12:00:00Z',
  }))
  const state = {
    session: sessionFor(config.initialUser === undefined ? 'admin-a' : config.initialUser),
    rows, newsletterRows: Array.from({length:3},(_,i)=>({id:'subscriber-'+i,email:'weekly'+i+'@example.invalid',site_id:i%2?'it':'si',language:i%2?'it':'sl',status:i===2?'unsubscribed':'active',consent_at:'2026-11-29T12:00:00Z',created_at:'2026-11-29T12:00:00Z',unsubscribed_at:i===2?'2026-11-29T13:00:00Z':null,unsubscribe_token:String(i).repeat(64)})), rpcs: [], requests: [], aborted: 0, loginCalls: 0, logoutCalls: 0, instanceId: crypto.randomUUID(),
    failInboxStatus: 0, failUpdate: false, missingUpdate: false,
    updateDelay: 0, loginDelay: 0, loginError: false, logoutDelay: 0, logoutError: false,
    inboxDelay: 0, roleError: false,
    ...config,
  }
  state.setUser = id => {
    state.session = sessionFor(id)
    for (const callback of callbacks) callback(id ? 'SIGNED_IN' : 'SIGNED_OUT', state.session)
  }
  const delay = (ms, signal) => new Promise((resolve, reject) => {
    if (signal?.aborted) { state.aborted++; reject(new DOMException('Aborted', 'AbortError')); return }
    const onAbort = () => { clearTimeout(timer); state.aborted++; reject(new DOMException('Aborted', 'AbortError')) }
    const timer = setTimeout(() => { signal?.removeEventListener('abort', onAbort); resolve() }, ms)
    signal?.addEventListener('abort', onAbort, { once: true })
  })
  const response = (data, count = null) => ({ data, error: null, count, status: 200 })
  const failure = (status, code = 'TEST_ERROR') => ({ data: null, count: null, status, error: { code, message: 'Isolated failure' } })
  class Builder {
    constructor(table) { this.table = table; this.filters = {}; this.start = 0; this.end = 24; this.operation = 'read' }
    select() { return this }
    eq(key, value) { this.filters[key] = value; return this }
    order() { return this }
    lte() { return this }
    ilike(_key,value) { this.search=value; return this }
    range(start, end) { this.start = start; this.end = end; return this }
    or(value) { this.search = value; return this }
    update(value) { this.operation = 'update'; this.patch = value; return this }
    single() { this.singleResult = true; return this }
    abortSignal(signal) { this.signal = signal; return this }
    then(resolve, reject) { return this.execute().then(resolve, reject) }
    async execute() {
      state.requests.push({ table: this.table, operation: this.operation, filters: { ...this.filters }, start: this.start, search: this.search || '', user: state.session?.user.id || null })
      if (this.table === 'user_roles') {
        const id = this.filters.user_id
        await delay(config.roleDelays?.[id] || 0, this.signal)
        if (state.roleError) return failure(500)
        return response(id?.startsWith('admin-') ? [{ role: 'admin' }] : [])
      }
      if (this.table === 'sites') { await delay(0, this.signal); return response([{ id: 'si', name: 'Slovenija', domain:'slovenia.example.invalid' }, { id: 'it', name: 'Italia', domain:'italy.example.invalid' }]) }
      if (this.table === 'pet_inquiry_attachments') { await delay(0, this.signal); return response([]) }
      if(this.table === 'pet_newsletter_subscribers') {
        if(state.failNewsletterStatus) return failure(state.failNewsletterStatus,state.failNewsletterStatus===401?'PGRST301':'42501')
        if(this.operation==='update') { const row=state.newsletterRows.find(r=>r.id===this.filters.id); if(!row)return failure(404);row.status=this.patch.status;row.unsubscribed_at=new Date().toISOString();return response({...row}) }
        let selected=state.newsletterRows.filter(row=>Object.entries(this.filters).every(([key,value])=>row[key]===value));const needle=this.search?.replaceAll('%','').toLowerCase();if(needle)selected=selected.filter(row=>row.email.includes(needle));return response(selected.slice(this.start,this.end+1).map(row=>({...row})),selected.length)
      }
      if (this.table !== 'pet_inquiries') return failure(400)
      if (this.operation === 'update') {
        await delay(state.updateDelay, this.signal)
        if (state.failUpdate) return failure(500)
        if (state.missingUpdate) return response(null)
        const row = state.rows.find(item => item.id === this.filters.id)
        if (!row) return failure(404)
        if (row.updated_at !== this.filters.updated_at) return failure(406, 'PGRST116')
        row.status = this.patch.status
        row.updated_at = '2026-11-29T15:00:00Z'
        return response({ ...row })
      }
      await delay(state.inboxDelay, this.signal)
      if (state.failInboxStatus) return failure(state.failInboxStatus, state.failInboxStatus === 401 ? 'PGRST301' : state.failInboxStatus === 403 ? '42501' : 'TEST_ERROR')
      let selected = state.rows.filter(row => Object.entries(this.filters).every(([key, value]) => row[key] === value))
      const needle = this.search?.match(/%([^%]*)%/)?.[1]?.replaceAll('\\_', '_').toLowerCase()
      if (needle) selected = selected.filter(row => [row.company, row.email, row.contact_name].some(value => value.toLowerCase().includes(needle)))
      return response(selected.slice(this.start, this.end + 1).map(row => ({ ...row })), selected.length)
    }
  }
  const client = {
    from: table => new Builder(table),
    rpc(name,params) {state.rpcs.push({name,params});return {abortSignal:async signal=>{await delay(0,signal);if(state.failDashboard)return failure(state.failDashboard,state.failDashboard===401?'PGRST301':state.failDashboard===403?'42501':'TEST_ERROR');const days=params._days;return response({totals:{visitors:32,sessions:40,activeVisitors:3,engagedSessions:20,contactClicks:9,legacyPageViews:188,testInquiries:2,pageViews:96,inquiries:12,sellerOffers:7,buyerRequests:5,newSubscribers:8,activeSubscribers:24,unsubscribed:2,openInquiries:4},series:Array.from({length:days},(_,i)=>({day:new Date(Date.UTC(2026,10,29-days+1+i)).toISOString().slice(0,10),views:i%9,visitors:i%4,sessions:i%5})),pages:[{page:'/',views:60},{page:'/buy-pet',views:36}],sources:[{source:'google',channel:'search',visitors:25,views:70},{source:'direct',channel:'direct',visitors:7,views:26}],devices:[{device:'mobile',views:71},{device:'desktop',views:25}],markets:[{site_id:'si',visitors:25,sessions:32,views:80},{site_id:'it',visitors:7,sessions:8,views:16}],countries:[{country:'SI',visitors:20,views:60}],campaigns:[{campaign:'weekly-pet',source:'email',visitors:4,views:12}],actions:[{action:'whatsapp',clicks:9,visitors:6}],measurementStartedAt:'2026-11-29T12:00:00Z',latestViewAt:'2026-11-29T12:00:00Z'})}} },
    auth: {
      onAuthStateChange(callback) {
        callbacks.add(callback)
        const initial = state.session
        queueMicrotask(() => callback('INITIAL_SESSION', initial))
        return { data: { subscription: { unsubscribe: () => callbacks.delete(callback) } } }
      },
      async getSession() { const snapshot = state.session; await delay(config.getSessionDelay || 0); return { data: { session: snapshot }, error: null } },
      async signInWithPassword() {
        state.loginCalls++
        await delay(state.loginDelay)
        if (state.loginError) return { data: { session: null }, error: { message: 'Invalid credentials' } }
        state.setUser('admin-a')
        const signedIn = state.session
        await delay(state.loginResultDelay || 0)
        state.loginCompleted = true
        return { data: { session: signedIn }, error: null }
      },
      async signOut() {
        state.logoutCalls++
        await delay(state.logoutDelay)
        state.setUser(null)
        return { error: state.logoutError ? { message: 'Offline sign out' } : null }
      },
    },
  }
  window.__adminMock = { state, client }
  if (config.switchAfter) setTimeout(() => state.setUser(config.switchAfter.user), config.switchAfter.delay)
}

const moduleSource = configured => `(${installMock.toString()})();\nexport const isSupabaseConfigured = () => ${configured};\nexport const getSupabase = () => window.__adminMock.client;`
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--disable-gpu'] })
let checks = 0
const scenarioFailures = []

async function scenario(config, run) {
  const scenarioNumber = checks + scenarioFailures.length + 1
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, hasTouch: Boolean(config.touch) })
  const errors = []
  const blocked = []
  try {
    await context.addInitScript(value => { window.__adminMockConfig = value }, config)
    await context.route('**/*', route => {
      const url = new URL(route.request().url())
      if (['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) return route.continue()
      blocked.push(url.origin)
      return route.abort()
    })
    await context.route('**/src/integrations/supabase/client.ts*', route => route.fulfill({ contentType: 'application/javascript', body: moduleSource(!config.unconfigured) }))
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(`${base}/admin#${config.startView || 'inbox'}`, { waitUntil: 'networkidle' })
    await page.waitForFunction(() => window.__adminMock)
    const documentId = await page.evaluate(() => window.__adminMock.state.instanceId)
    try { await run(page) } catch (error) {
      const currentDocument = await page.evaluate(() => window.__adminMock?.state.instanceId).catch(() => null)
      if (currentDocument !== documentId) throw new Error('The development document reloaded during the admin test; run against a stable Vite server.', { cause: error })
      throw error
    }
    assert.equal(await page.evaluate(() => window.__adminMock.state.instanceId), documentId, 'The test document must remain stable')
    assert.deepEqual(errors, [], 'No admin runtime errors')
    assert.deepEqual(blocked, [], 'No hosted service requests')
    checks++
    console.log(`Admin isolated scenario ${checks} passed.`)
  } catch (error) {
    scenarioFailures.push(`Scenario ${scenarioNumber}: ${error.stack || error.message}`)
    console.error(scenarioFailures.at(-1))
  } finally { await context.close() }
}

const state = (page, fn, value) => page.evaluate(
  `(${fn.toString()})(window.__adminMock.state, ${JSON.stringify(value) ?? 'undefined'})`,
)
const inbox = page => page.getByRole('heading', { name: 'Prejete ponudbe in povpraševanja', exact: true })
const open = (page, name) => page.getByRole('button', { name, exact: true }).click()

try {
  await scenario({ unconfigured: true }, async page => {
    await page.getByRole('heading', { name: 'Portal še ni povezan.' }).waitFor()
    assert.equal(await page.locator('input[type=password]').count(), 0)
    assert.equal(await state(page, s => s.requests.length), 0)
  })

  await scenario({ initialUser: null }, async page => {
    for (const viewport of [{ width: 390, height: 844 }, { width: 820, height: 390 }]) {
      await page.setViewportSize(viewport)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'Login remains contained on portrait and short landscape')
      for (const input of await page.locator('.admin-login-form input').all()) {
        assert.ok(await input.evaluate(el => Number.parseFloat(getComputedStyle(el).fontSize) >= 16), 'Login controls prevent iOS text zoom')
        assert.ok((await input.boundingBox()).height >= 48)
      }
      await page.getByRole('button', { name: 'Prijava v portal' }).scrollIntoViewIfNeeded()
      assert.equal(await page.getByRole('button', { name: 'Prijava v portal' }).isVisible(), true)
    }
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.locator('input[type=email]').fill('admin@example.invalid')
    await page.locator('input[type=password]').fill('test-only-password')
    await state(page, s => { s.loginError = true; s.loginDelay = 200 })
    await page.locator('.admin-login-form').evaluate(form => { form.requestSubmit(); form.requestSubmit() })
    await page.getByRole('alert').waitFor()
    assert.equal(await state(page, s => s.loginCalls), 1, 'Double-submit guarded synchronously')
    assert.equal(await page.locator('input[type=password]').inputValue(), '', 'Failed credentials not retained')
    await state(page, s => { s.loginError = false })
    await page.locator('input[type=password]').fill('test-only-password')
    await page.getByRole('button', { name: 'Prijava v portal' }).click()
    await inbox(page).waitFor()
    assert.equal(await page.locator('input[type=password]').count(), 0)
  })

  for (const newerUser of ['operator-b', null]) await scenario({ initialUser: null }, async page => {
    await state(page, s => { s.loginResultDelay = 500 })
    await page.locator('input[type=email]').fill('admin@example.invalid')
    await page.locator('input[type=password]').fill('test-only-password')
    await page.getByRole('button', { name: 'Prijava v portal' }).click()
    await inbox(page).waitFor()
    await state(page, (s, id) => { s.setUser(id) }, newerUser)
    await page.getByRole('heading', { name: newerUser ? 'Dostop za skrbnike.' : 'Dobrodošli nazaj.' }).waitFor()
    await page.waitForFunction(() => window.__adminMock?.state.loginCompleted)
    assert.equal(await page.locator('.admin-table,.admin-detail').count(), 0, 'Delayed sign-in result cannot override a newer session')
    assert.equal(await inbox(page).count(), 0)
  })

  await scenario({ getSessionDelay: 350, switchAfter: { user: 'operator-b', delay: 80 } }, async page => {
    await page.getByRole('heading', { name: 'Dostop za skrbnike.' }).waitFor()
    assert.equal(await page.locator('.admin-table').count(), 0, 'Stale getSession must not restore prior admin')
    assert.equal(await page.locator('.admin-detail').count(), 0)
    assert.equal(await state(page, s => s.requests.some(request => request.table === 'pet_inquiries' && request.user === 'operator-b')), false, 'Wrong-role session never fetches contacts')
  })

  await scenario({}, async page => {
    await inbox(page).waitFor()
    assert.match(await page.locator('.admin-table tbody tr').first().innerText(), /PET predoblike/, 'Supplier preforms use the native material label')
    await open(page, 'Firma 00')
    assert.match(await page.locator('.admin-detail-grid').innerText(), /PET predoblike/, 'Intact preforms are not displayed as regrind in details')
    await page.getByRole('button', { name: 'Zapri podrobnosti' }).click()
    await page.getByRole('button', { name: 'Naslednja stran' }).click()
    await page.getByText('Stran 2 od 3', { exact: true }).waitFor()
    const before = await state(page, s => s.requests.length)
    await page.locator('#admin-role').selectOption('buy')
    await page.getByText('Stran 1 od 2', { exact: true }).waitFor()
    assert.equal(await state(page, (s, start) => s.requests.slice(start).some(request => request.table === 'pet_inquiries' && request.filters.role === 'buy' && request.start !== 0), before), false, 'Filter and page reset atomically')
    await page.getByRole('button', { name: 'Naslednja stran' }).click()
    await page.getByText('Stran 2 od 2', { exact: true }).waitFor()
    await state(page, s => { s.rows = s.rows.filter(row => row.role === 'buy').slice(0, 1) })
    await page.getByRole('button', { name: 'Osveži seznam povpraševanj' }).click()
    await page.getByText('Stran 1 od 1', { exact: true }).waitFor()
    assert.equal(await page.locator('.admin-table tbody tr').count(), 1, 'Removed final-page rows clamp to a valid page')
    await page.getByRole('searchbox').fill('Firma_1')
    await page.waitForFunction(() => window.__adminMock?.state.requests.some(request => request.search.includes('Firma\\_1')))
  })

  await scenario({}, async page => {
    await inbox(page).waitFor()
    await state(page, s => { s.rows[0].email = 'victim@example.invalid?bcc=attacker%40evil.invalid' })
    await page.getByRole('button', { name: 'Osveži seznam povpraševanj' }).click()
    await open(page, 'Firma 00')
    await page.waitForFunction(() => document.activeElement?.id === 'admin-detail-title')
    const href = await page.locator('.admin-detail a[href^=mailto]').getAttribute('href')
    assert.equal(new URL(href).search, '', 'Historical email cannot add mailto headers')
    assert.ok(href.includes('%3Fbcc%3D'))
    await page.getByRole('button', { name: 'Zapri podrobnosti' }).click()
    assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Firma 00', 'Closing details restores row focus')
    await open(page, 'Firma 00')
    await state(page, s => { s.failUpdate = true })
    await page.locator('.admin-detail select').selectOption('contacted')
    await page.locator('.admin-detail [role=alert]').waitFor()
    assert.equal(await page.locator('.admin-detail select').inputValue(), 'new')
    assert.doesNotMatch(await page.locator('.admin-detail-footer [role=status]').innerText(), /Sprememba je shranjena/)
    await state(page, s => { s.failUpdate = false; s.missingUpdate = true })
    await page.locator('.admin-detail select').selectOption('contacted')
    await page.locator('.admin-detail [role=alert]').waitFor()
    assert.equal(await page.locator('.admin-detail select').inputValue(), 'new', 'Missing server confirmation is a failure')
    await state(page, s => { s.missingUpdate = false })
    await page.locator('.admin-detail select').selectOption('contacted')
    await page.getByText('Sprememba je shranjena.', { exact: true }).waitFor()
    assert.equal(await page.locator('.admin-detail select').inputValue(), 'contacted')
  })

  await scenario({}, async page => {
    await inbox(page).waitFor()
    await open(page, 'Firma 00')
    await state(page, s => { s.rows[0].status = 'closed'; s.rows[0].updated_at = '2026-11-29T14:00:00Z' })
    await page.locator('.admin-detail select').selectOption('contacted')
    await page.locator('.admin-detail [role=alert]').waitFor()
    assert.equal(await state(page, s => s.rows[0].status), 'closed', 'Stale detail must not overwrite a newer operator update')
    assert.equal(await page.locator('.admin-detail select').inputValue(), 'new', 'Unconfirmed write leaves the viewed status unchanged')
    assert.doesNotMatch(await page.locator('.admin-detail-footer [role=status]').innerText(), /Sprememba je shranjena/)
    await page.getByRole('button', { name: 'Osveži seznam povpraševanj' }).click()
    await page.waitForFunction(() => document.querySelector('.admin-detail select')?.value === 'closed')
  })

  await scenario({}, async page => {
    await inbox(page).waitFor()
    await open(page, 'Firma 00')
    await state(page, s => { s.updateDelay = 500 })
    await page.locator('.admin-detail select').selectOption('contacted')
    await open(page, 'Firma 01')
    assert.doesNotMatch(await page.locator('.admin-detail-footer [role=status]').innerText(), /Shranjevanje/, 'Pending status belongs to the original contact')
    await page.waitForFunction(() => window.__adminMock?.state.rows[0].status === 'contacted')
    await page.waitForFunction(() => document.querySelector('.admin-detail select')?.disabled === false)
    assert.match(await page.locator('#admin-detail-title').innerText(), /Firma 01/, 'Late update cannot reopen a previous contact')
    assert.doesNotMatch(await page.locator('.admin-detail-footer [role=status]').innerText(), /Sprememba je shranjena/, 'Unrelated detail never reports another contact saved')
    await page.locator('.admin-detail select').selectOption('closed')
    await page.getByRole('button', { name: 'Zapri podrobnosti' }).click()
    await page.waitForFunction(() => window.__adminMock?.state.rows[1].status === 'closed')
    assert.equal(await page.locator('.admin-detail').count(), 0, 'Closing a pending detail stays closed')
  })

  for (const status of [401, 403]) await scenario({}, async page => {
    await inbox(page).waitFor()
    await open(page, 'Firma 00')
    await state(page, (s, status) => { s.failInboxStatus = status }, status)
    await page.getByRole('button', { name: 'Osveži seznam povpraševanj' }).click()
    await page.getByRole('heading', { name: status === 401 ? 'Dobrodošli nazaj.' : 'Dostopa ni mogoče potrditi.' }).waitFor()
    assert.equal(await page.locator('.admin-table,.admin-detail').count(), 0, 'Expired/denied access clears contact UI')
    assert.doesNotMatch(await page.locator('body').innerText(), /contact0@example.invalid/)
  })

  await scenario({}, async page => {
    await inbox(page).waitFor()
    await open(page, 'Firma 00')
    await state(page, s => { s.updateDelay = 1000; s.logoutDelay = 500; s.logoutError = true })
    await page.locator('.admin-detail select').selectOption('contacted')
    await page.getByRole('button', { name: 'Odjava', exact: true }).click()
    await page.getByRole('heading', { name: 'Dobrodošli nazaj.' }).waitFor()
    assert.equal(await page.locator('.admin-table,.admin-detail').count(), 0, 'Logout hides PII before network confirmation')
    await page.getByRole('alert').waitFor()
    assert.ok(await state(page, s => s.aborted > 0), 'Leaving admin aborts pending data work')
    assert.doesNotMatch(await page.locator('body').innerText(), /contact0@example.invalid/)
    assert.equal(await page.locator('input[type=password]').inputValue(), '')
  })

  await scenario({}, async page => {
    await inbox(page).waitFor()
    const longCompany = 'LongCompanyNameWithoutSpaces'.repeat(7)
    await state(page, (s, value) => { s.rows[0].company = value; s.rows[0].email = 'long'.repeat(40) + '@example.invalid' }, longCompany)
    await page.getByRole('button', { name: 'Osveži seznam povpraševanj' }).click()
    await open(page, longCompany)
    for (const viewport of [{ width: 320, height: 900 }, { width: 390, height: 844 }, { width: 768, height: 900 }, { width: 820, height: 390 }]) {
      await page.setViewportSize(viewport)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `No admin page overflow at ${viewport.width}x${viewport.height}`)
      for (const control of await page.locator('.admin-shell input,.admin-shell select').all()) {
        const typography=await control.evaluate(el=>({font:getComputedStyle(el).fontSize,name:el.id||el.name||el.tagName}))
        assert.ok(Number.parseFloat(typography.font)>=16, `Native control ${typography.name} (${typography.font}) is readable at ${viewport.width}x${viewport.height}`)
        assert.ok((await control.boundingBox()).height >= 48)
      }
      const table = page.locator('.admin-table-wrap')
      await table.evaluate(el => { el.scrollLeft = el.scrollWidth })
      assert.ok(await table.evaluate(el => {
        const lastCell = el.querySelector('tbody tr td:last-child')
        return lastCell.getBoundingClientRect().right <= el.getBoundingClientRect().right + 1
      }), 'Last table column remains reachable inside its own scroll region')
      await table.evaluate(el => { el.scrollLeft = 0 })
    }
    await page.locator('#admin-role').selectOption('buy')
    assert.equal(await page.locator('.admin-detail').count(), 0, 'Changing filters removes the prior contact detail')
    await state(page, s => { s.inboxDelay = 1000 })
    await page.getByRole('button', { name: 'Osveži seznam povpraševanj' }).click()
    await state(page, s => { s.setUser('operator-b') })
    await page.getByRole('heading', { name: 'Dostop za skrbnike.' }).waitFor()
    assert.ok(await state(page, s => s.aborted > 0), 'Session changes cancel in-flight contact requests')
    assert.equal(await page.locator('.admin-table,.admin-detail').count(), 0)
    const stored = await page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage))))
    assert.doesNotMatch(stored, /contact0@example\.invalid|LongCompanyNameWithoutSpaces|longlonglong/, 'Contact data never enters local storage')
  })

  await scenario({ touch: true }, async page => {
    await inbox(page).waitFor()
    await page.setViewportSize({ width: 1280, height: 800 })
    assert.equal(await page.evaluate(() => matchMedia('(pointer: coarse)').matches), true)
    await open(page, 'Firma 00')
    for (const control of await page.locator('.admin-shell input,.admin-shell select').all()) {
      assert.ok(await control.evaluate(el => Number.parseFloat(getComputedStyle(el).fontSize) >= 16), 'Touch controls stay readable even above phone breakpoints')
      assert.ok((await control.boundingBox()).height >= 48)
    }
    for (const button of await page.locator('.admin-button:visible,.admin-icon-button:visible').all()) assert.ok((await button.boundingBox()).height >= 44)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  })

  await scenario({startView:'overview'},async page=>{
    await page.getByRole('heading',{name:'Pregled poslovanja',exact:true}).waitFor()
    for(const viewport of [{width:320,height:900},{width:390,height:844},{width:768,height:900},{width:1440,height:900}]) {
      await page.setViewportSize(viewport)
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Dashboard fits each viewport')
      if(viewport.width===390||viewport.width===1440) await auditScreenshot(page,`admin-overview-${viewport.width===390?'mobile':'desktop'}`)
    }
    await page.setViewportSize({width:390,height:844})
    await page.getByRole('button',{name:'Odpri meni portala',exact:true}).click()
    await page.getByRole('dialog').waitFor()
    await page.getByRole('dialog').getByRole('button',{name:'Analitika',exact:true}).click()
    await page.getByRole('heading',{name:'Analitika spletnih strani',exact:true}).waitFor()
    assert.equal(await page.getByRole('dialog').count(),0)
    await page.getByLabel('Obdobje',{exact:true}).selectOption('7')
    await page.waitForFunction(()=>window.__adminMock.state.rpcs.some(r=>r.params._days===7))
    await page.getByLabel('Izberi trg',{exact:true}).selectOption('it')
    await page.waitForFunction(()=>window.__adminMock.state.rpcs.some(r=>r.params._site_id==='it'&&r.params._days===7))
    assert.ok(await page.getByText('Obiskovalci', {exact:true}).count() > 0)
    await page.getByRole('heading',{name:'Države obiskovalcev',exact:true}).waitFor()
    const reportDownload=page.waitForEvent('download')
    await page.getByRole('button',{name:'Izvozi CSV',exact:true}).click()
    const reportFile=await reportDownload
    const reportCsv=await readFile(await reportFile.path(),'utf8')
    assert.ok(reportCsv.includes('Obiskovalci') && reportCsv.includes('Europe/Ljubljana'))
    await page.getByText('Prikaži podatke',{exact:true}).click()
    assert.equal(await page.locator('.dashboard-data tbody tr').count(),7)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    await state(page,s=>{s.failDashboard=500})
    await page.getByRole('button',{name:'Osveži analitiko',exact:true}).click()
    await page.getByRole('heading',{name:'Podatkov trenutno ni mogoče naložiti.',exact:true}).waitFor()
    assert.equal(await page.locator('.dashboard-kpi').count(),0,'Error must not become fabricated zero metrics')
  })
  await scenario({startView:'subscribers'},async page=>{
    await page.getByRole('heading',{name:'Naročniki tedenske ponudbe',exact:true}).waitFor()
    await page.getByRole('link',{name:'weekly0@example.invalid',exact:true}).waitFor()
    await page.setViewportSize({width:390,height:844})
    await auditScreenshot(page,'admin-subscribers-mobile')
    for(const viewport of [{width:320,height:900},{width:390,height:844},{width:768,height:900},{width:1440,height:900}]){await page.setViewportSize(viewport);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Subscriber list fits each viewport')}
    await page.getByRole('button',{name:'Odjavi naročnika weekly0@example.invalid',exact:true}).click()
    await page.getByRole('link',{name:'weekly0@example.invalid',exact:true}).waitFor({state:'detached'})
    const downloadPromise=page.waitForEvent('download')
    await page.getByRole('button',{name:'Izvozi aktivne',exact:true}).click()
    const download=await downloadPromise;const csv=await readFile(await download.path(),'utf8')
    assert.match(csv,/weekly1@example.invalid/);assert.doesNotMatch(csv,/weekly0@example.invalid|weekly2@example.invalid/);assert.match(csv,/https:\/\/italy.example.invalid\/unsubscribe#token=/)
    await state(page,s=>{s.failNewsletterStatus=403})
    await page.getByRole('button',{name:'Osveži naročnike',exact:true}).click()
    await page.getByRole('heading',{name:'Dostopa ni mogoče potrditi.',exact:true}).waitFor()
    assert.equal(await page.locator('.subscriber-table').count(),0,'Subscriber data disappears on access loss')
  })

  if(scenarioFailures.length) throw new AggregateError(scenarioFailures.map(message=>new Error(message)),`${scenarioFailures.length} admin scenarios failed; ${checks} passed.`)
  console.log(`${checks} admin UI scenarios passed with isolated local Supabase mocks, including the unconfigured UI branch. No hosted authentication, database writes or authorization claim.`)
} finally { await browser.close() }
