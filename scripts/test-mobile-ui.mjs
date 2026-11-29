import assert from 'node:assert/strict';
import { access, mkdir, writeFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices, webkit } from 'playwright';

const repository = fileURLToPath(new URL('../', import.meta.url));
const base = new URL(process.env.MOBILE_TEST_BASE_URL || process.env.UI_BASE_URL || process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3000');
if (!['http:', 'https:'].includes(base.protocol) || !['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)
  || base.username || base.password || base.pathname !== '/' || base.search || base.hash) {
  throw new Error('Mobile UI checks require a loopback root URL; hosted endpoints are not supported.');
}
const engines = [...new Set((process.env.MOBILE_TEST_ENGINES || 'chromium').split(',').map(value => value.trim()))];
assert.ok(engines.length && engines.every(engine => ['chromium', 'webkit'].includes(engine)), 'MOBILE_TEST_ENGINES supports chromium and webkit only.');
const artifacts = path.join(repository, 'test-results/mobile-v2');
await mkdir(artifacts, { recursive: true });

const routes = {
  si: ['/', '/prodaja-pet', '/nakup-pet', '/materiali/pet-kosmici', '/materiali/mlete-predoblike'],
  it: ['/', '/vendere-pet', '/acquistare-pet', '/materiali/scaglie-pet', '/materiali/macinato-preforme'],
  hu: ['/', '/pet-eladas', '/pet-vasarlas', '/anyagok/pet-pehely', '/anyagok/eloforma-daralek'],
  hr: ['/', '/prodaja-pet', '/kupnja-pet', '/materijali/pet-pahuljice', '/materijali/mljevene-predforme'],
  cz: ['/', '/prodej-pet', '/nakup-pet', '/materialy/pet-vlocky', '/materialy/drt-z-preforem'],
  sk: ['/', '/predaj-pet', '/nakup-pet', '/materialy/pet-vlocky', '/materialy/drt-z-predforiem'],
  rs: ['/', '/prodaja-pet', '/kupovina-pet', '/materijali/pet-pahuljice', '/materijali/mlevene-predforme'],
  at: ['/', '/pet-verkaufen', '/pet-kaufen', '/materialien/pet-flakes', '/materialien/preform-mahlgut'],
  de: ['/', '/pet-verkaufen', '/pet-kaufen', '/materialien/pet-flakes', '/materialien/preform-mahlgut'],
  global: ['/', '/sell-pet', '/buy-pet', '/materials/pet-flakes', '/materials/preform-regrind'],
};
const preformRoutes = {
  si: '/materiali/pet-predoblike', it: '/materiali/preforme-pet', hu: '/anyagok/pet-eloformak',
  hr: '/materijali/pet-predforme', cz: '/materialy/pet-predlisky', sk: '/materialy/pet-predlisky',
  rs: '/materijali/pet-predforme', at: '/materialien/pet-preforms', de: '/materialien/pet-preforms',
  global: '/materials/pet-preforms',
};
for (const [market, route] of Object.entries(preformRoutes)) routes[market].push(route);
const pageKinds = ['home', 'sell', 'buy', 'flakes', 'regrind', 'preforms'];
const viewports = [{ width: 320, height: 740 }, { width: 360, height: 800 }, { width: 390, height: 844 }, { width: 430, height: 932 }, { width: 820, height: 390 }];
const summary = { passed: false, startedAt: new Date().toISOString(), baseUrl: base.href, engines: [], browserVersions: {}, touchCapabilities: {}, trustedTouchChecks: 0, imageReadiness: [], layouts: 0, utilityPages: 0, materialRoleChecks: 0, touchJourneys: 0, reducedHeightForms: 0, mockedSubmissions: 0, externalRequests: [], errors: [] };
const imageResponses = new WeakMap();
let currentCase = 'browser startup';

function urlFor(route, market) {
  const url = new URL(route, base); url.searchParams.set('market', market); return url.href;
}

async function chromiumExecutable() {
  for (const candidate of [process.env.CHROMIUM_PATH, '/usr/bin/chromium', '/usr/bin/chromium-browser', chromium.executablePath()].filter(Boolean)) {
    try { await access(candidate, constants.X_OK); return candidate; } catch { /* Try another installed executable. */ }
  }
  throw new Error('Chromium is missing; install the Playwright browser or configure CHROMIUM_PATH.');
}

async function tapVisible(page, selector) {
  const box = await page.locator(selector).boundingBox();
  const viewport = page.viewportSize();
  assert.ok(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= viewport.width + 1
    && box.y + box.height <= viewport.height + 1, `${currentCase}: actual viewport target is visible: ${selector}`);
  // Locator taps may scroll a sticky element's ancestor. Coordinates exercise
  // the target where a person actually sees it, without an artificial jump.
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

async function fullPageCapture(page, filename) {
  for (const image of await page.locator('main img').all()) {
    await image.scrollIntoViewIfNeeded();
    if (page.context().browser().browserType().name() === 'webkit') await page.waitForLoadState('networkidle');
    await page.waitForFunction(element => element.isConnected && element.complete && element.naturalWidth > 0 && Boolean(element.currentSrc),
      await image.elementHandle(), { timeout: 12000 });
    await page.evaluate(async () => { await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); });
    const state = await image.evaluate(element => ({ src: element.getAttribute('src'), currentSrc: element.currentSrc,
      complete: element.complete, naturalWidth: element.naturalWidth, naturalHeight: element.naturalHeight }));
    assert.equal(new URL(state.currentSrc).origin, base.origin, 'Screenshot material image remains local');
    const responseStatus = imageResponses.get(page)?.get(state.currentSrc) ?? null;
    assert.ok(responseStatus === null || (responseStatus >= 200 && responseStatus < 300) || responseStatus === 304,
      `Material image request succeeded: ${state.currentSrc} HTTP${responseStatus}`);
    const record = { case: currentCase, ...state, responseStatus, decoded: false };
    summary.imageReadiness.push(record);
    try {
      await image.evaluate(element => element.decode());
      record.decoded = true;
    } catch (error) {
      throw new Error(`Material image decode failed after load: ${JSON.stringify(record)}; ${error.message}`, { cause: error });
    }
  }
  await page.evaluate(async () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    await document.fonts.ready;
    await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
  });
  await page.screenshot({ path: path.join(artifacts, filename), fullPage: true, animations: 'disabled' });
}

async function settled(page, pathname, market, status = 200) {
  const response = await page.goto(urlFor(pathname, market), { waitUntil: 'load' });
  assert.equal(response.status(), status, `${currentCase}: HTTP status`);
  await page.locator('h1').waitFor();
  // `load` and server-rendered headings can precede Start's initial route
  // canonicalization. Observe its existing hydration/commit signals before
  // rotating to another document; an idle router alone is not sufficient.
  await page.waitForFunction(() => {
    const router = window.__TSR_ROUTER__;
    const state = router?.state;
    return router && !window.$_TSR && state?.status === 'idle' && !state.isLoading
      && state.resolvedLocation?.publicHref === location.pathname + location.search + location.hash;
  });
  if (page.context().browser().browserType().name() === 'webkit') await page.waitForLoadState('networkidle');
  await page.evaluate(async () => { await document.fonts.ready; await new Promise(requestAnimationFrame); });
  assert.equal(new URL(page.url()).pathname, pathname, `${currentCase}: resolved native path stays on the requested page`);
  // Linux WebKit can report maxTouchPoints=0 despite trusted touch events.
  // Verify event support/media here and trusted input separately in each journey.
  assert.equal(await page.evaluate(() => ('ontouchstart' in window || navigator.maxTouchPoints > 0) && matchMedia('(pointer: coarse)').matches), true, `${currentCase}: touch context is active`);
  assert.equal(await page.evaluate(() => innerWidth), page.viewportSize().width, `${currentCase}: mobile viewport metadata is respected`);
  assert.equal(await page.locator('h1').count(), 1, `${currentCase}: one visible page heading`);
}

async function layout(page, { utility = false } = {}) {
  assert.equal(await page.locator('.market-trigger,.market-dialog,.market-options').count(), 0, `${currentCase}: no public country/language chooser`);
  const findings = await page.evaluate(({ utility }) => {
    const issues = [];
    const visible = element => element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden';
    if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('horizontal document overflow');
    for (const element of document.querySelectorAll('h1,h2,h3,main p,legend,label')) {
      if (!visible(element)) continue;
      const box = element.getBoundingClientRect();
      if (box.left < -1 || box.right > innerWidth + 1) issues.push(`text outside viewport: ${element.tagName} ${element.textContent.trim().slice(0, 70)}`);
      if (element.clientWidth && element.scrollWidth > element.clientWidth + 2) issues.push(`text/control overflow: ${element.tagName} ${element.textContent.trim().slice(0, 70)}`);
      for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
        const style = getComputedStyle(parent);
        if (['hidden', 'clip'].includes(style.overflowY)) {
          const bounds = parent.getBoundingClientRect();
          if (box.top < bounds.top - 2 || box.bottom > bounds.bottom + 2) issues.push(`text clipped vertically: ${element.tagName}`);
        }
      }
    }
    const controls = utility ? 'main > a,main > header a,main > footer a,.privacy-back,.privacy-page-footer a,.error-page .button,main button,main input'
      : '.site-header a,.site-header button,main button,.material-entry h3 a,.material-card-link,.back-link,.site-footer a,.site-footer button';
    for (const element of document.querySelectorAll(controls)) {
      if (!visible(element)) continue;
      const box = element.getBoundingClientRect();
      if (box.width < 43.5 || box.height < 43.5) issues.push(`small standalone touch target ${Math.round(box.width)}×${Math.round(box.height)}: ${element.getAttribute('aria-label') || element.textContent.trim().slice(0, 55)}`);
    }
    for (const input of document.querySelectorAll('input,select,textarea')) {
      if (visible(input) && parseFloat(getComputedStyle(input).fontSize) < 16) issues.push(`input font below16px: ${input.name || input.type}`);
    }
    for (const image of document.querySelectorAll('main img')) {
      const box = image.getBoundingClientRect();
      if (visible(image) && box.top < innerHeight && box.bottom > 0 && (!image.complete || !image.naturalWidth)) issues.push('visible material image failed to load');
    }
    return issues;
  }, { utility });
  assert.deepEqual(findings, [], currentCase);
}

async function assertUnlocked(page) {
  assert.equal(await page.evaluate(() => document.body.style.overflow), '', `${currentCase}: body scrolling restored`);
  assert.equal(await page.evaluate(() => document.documentElement.style.overflow), '', `${currentCase}: root scrolling restored`);
  assert.equal(await page.locator('main').evaluate(main => main.inert), false, `${currentCase}: main no longer inert`);
}

async function formGeometry(page) {
  await page.waitForFunction(() => {
    const dialog = document.querySelector('.inquiry-dialog')?.getBoundingClientRect();
    const scroller = document.querySelector('.inquiry-scroll')?.getBoundingClientRect();
    return dialog && scroller && dialog.top >= 0 && dialog.bottom <= innerHeight + 1 && scroller.height >= 100;
  }, undefined, { timeout: 2000 });
  const problems = await page.locator('.inquiry-dialog').evaluate(dialog => {
    const issues = [];
    const box = dialog.getBoundingClientRect();
    const close = dialog.querySelector('.inquiry-close').getBoundingClientRect();
    const scroll = dialog.querySelector('.inquiry-scroll');
    if (box.left < 0 || box.right > innerWidth || box.top < 0 || box.bottom > innerHeight + 1) issues.push('dialog outside viewport');
    if (close.top < 0 || close.bottom > innerHeight || close.width < 44 || close.height < 44) issues.push('close control clipped or too small');
    if (scroll.clientHeight < 100) issues.push(`field viewport too short: ${scroll.clientHeight}`);
    if (scroll.scrollWidth > scroll.clientWidth + 1) issues.push('form horizontal overflow');
    for (const element of dialog.querySelectorAll('input,select,textarea')) {
      if (parseFloat(getComputedStyle(element).fontSize) < 16) issues.push(`input font below16px: ${element.name}`);
      if (element.getBoundingClientRect().height < 44) issues.push(`small input target: ${element.name}`);
    }
    return issues;
  });
  assert.deepEqual(problems, [], currentCase);
  assert.equal(await page.locator('main').evaluate(main => main.inert), true, `${currentCase}: background inert during form`);
  await page.locator('.mobile-toggle').evaluate(element => element.focus());
  assert.equal(await page.locator('.inquiry-dialog').evaluate(element => element.contains(document.activeElement)), true, `${currentCase}: background cannot take focus during inquiry`);
}

async function materialRole(page, role, material, screenshotName,
  opener = page.locator('.inner-hero .hero-actions button').nth(role === 'buy' ? 0 : 1)) {
  await opener.tap();
  const dialog = page.locator('.inquiry-dialog');
  await dialog.waitFor();
  assert.equal(await dialog.locator('[name=material]').inputValue(), material, `${currentCase}: material prefill`);
  assert.equal(await dialog.locator(`[name=application] option[value=${role === 'buy' ? 'film' : 'bottler'}]`).count(), 1, `${currentCase}: inquiry role`);
  assert.equal(await dialog.locator('[name=material] option[value=preforms]').count(), role === 'sell' ? 1 : 0, `${currentCase}: intact preforms are purchase-only`);
  await formGeometry(page);
  await dialog.locator('button[type=submit]').focus();
  await page.keyboard.press('Tab');
  assert.equal(await dialog.evaluate(element => element.contains(document.activeElement)), true, `${currentCase}: keyboard focus remains inside inquiry`);
  await dialog.locator('.inquiry-scroll').evaluate(element => { element.scrollTop = element.scrollHeight; });
  const close = page.locator('.inquiry-close');
  const closeBox = await close.boundingBox();
  assert.ok(closeBox.y >= 0 && closeBox.y + closeBox.height <= page.viewportSize().height, `${currentCase}: close remains visible after form scroll`);
  if (screenshotName) await page.screenshot({ path: path.join(artifacts, screenshotName), animations: 'disabled' });
  await close.tap();
  await dialog.waitFor({ state: 'hidden' });
  await assertUnlocked(page);
  assert.equal(await opener.evaluate(element => document.activeElement === element), true, `${currentCase}: opener focus restored`);
  summary.materialRoleChecks++;
}

async function touchJourney(page, engine, viewport) {
  currentCase = `${engine} ${viewport.width}×${viewport.height} menu-inquiry`;
  await settled(page, routes.de[4], 'de');
  await page.evaluate(async () => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
  });
  const footerScroll = await page.evaluate(() => scrollY);
  const menu = page.locator('.mobile-toggle');
  const touchBefore = await page.evaluate(() => window.__mobileTrustedTouchEvents);
  await tapVisible(page, '.mobile-toggle');
  assert.ok(await page.evaluate(() => window.__mobileTrustedTouchEvents) > touchBefore, 'A real browser-emulated touch event opened the menu');
  summary.trustedTouchChecks++;
  assert.equal(await menu.getAttribute('aria-expanded'), 'true');
  assert.ok(Math.abs(await page.evaluate(() => scrollY) - footerScroll) <= 1, 'Opening sticky menu at the footer preserves scroll position');
  await layout(page);
  await page.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  assert.equal(await menu.evaluate(element => element === document.activeElement), true);
  await assertUnlocked(page);
  // This also covers another component opening a form while the disclosure is
  // open; React must transfer the lock without leaving the hidden menu active.
  const unlockedMainWidth = await page.locator('main').evaluate(element => element.getBoundingClientRect().width);
  await tapVisible(page, '.mobile-toggle');
  await page.locator('.inner-hero .hero-actions button').first().dispatchEvent('click');
  await page.locator('.inquiry-dialog').waitFor();
  assert.equal(await menu.getAttribute('aria-expanded'), 'false', 'An inquiry closes the mobile menu');
  assert.equal(await page.evaluate(() => ['hidden', 'clip'].includes(document.body.style.overflow)), true, 'Menu lock transfers to inquiry');
  assert.ok(Math.abs(await page.locator('main').evaluate(element => element.getBoundingClientRect().width) - unlockedMainWidth) <= 1, 'Lock handoff does not double-compensate page width');
  await formGeometry(page);
  await page.locator('.inquiry-close').tap();
  await assertUnlocked(page);
  // Direct tenant URLs continue to serve their own language. This is a test
  // fixture navigation, not a public country-switching control.
  await settled(page, routes.it[4], 'it');
  await page.waitForLoadState('networkidle');
  assert.match(await page.locator('html').getAttribute('lang'), /^it/, 'Direct Italian tenant route retains its language');
  await assertUnlocked(page);
  await materialRole(page, 'buy', 'regrind', `${engine}-${viewport.width}-inquiry-scroll.png`);
  await materialRole(page, 'sell', 'regrind');
  await tapVisible(page, '.mobile-toggle');
  await page.locator('.header-contact').tap();
  await page.waitForURL(url => url.hash === '#contact');
  assert.equal(new URL(page.url()).pathname, routes.it[4], 'Contact preserves selected material route');
  await page.evaluate(async () => { await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); });
  const geometry = await page.evaluate(() => ({ headerBottom: document.querySelector('.site-header').getBoundingClientRect().bottom, headingTop: document.querySelector('#contact h2').getBoundingClientRect().top }));
  assert.ok(geometry.headingTop >= geometry.headerBottom, 'Contact heading remains clear of sticky header');
  assert.ok(geometry.headingTop < viewport.height - 20, 'Native contact anchor scrolls its heading into view');
  await page.locator('#contact button').last().tap();
  assert.equal(await page.locator('.inquiry-dialog [name=material]').inputValue(), 'regrind');
  await page.keyboard.press('Escape');
  await assertUnlocked(page);
  if (viewport.width === 390) {
    await page.locator('.inner-hero .hero-actions button').first().tap();
    await page.locator('.inquiry-dialog [name=company]').tap();
    await page.setViewportSize({ width: viewport.width, height: 480 });
    await page.evaluate(async () => { await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); });
    await formGeometry(page);
    await page.waitForFunction(() => {
      const input = document.querySelector('.inquiry-dialog [name=company]')?.getBoundingClientRect();
      const scroller = document.querySelector('.inquiry-scroll')?.getBoundingClientRect();
      return input && scroller && input.top >= scroller.top - 1 && input.bottom <= scroller.bottom + 1;
    });
    const focusedGeometry = await page.locator('.inquiry-dialog').evaluate(dialog => ({
      input: dialog.querySelector('[name=company]').getBoundingClientRect().toJSON(),
      scroller: dialog.querySelector('.inquiry-scroll').getBoundingClientRect().toJSON(),
    }));
    assert.ok(focusedGeometry.input.top >= focusedGeometry.scroller.top - 1
      && focusedGeometry.input.bottom <= focusedGeometry.scroller.bottom + 1, 'Focused field remains above the pinned footer after viewport shrink');
    await page.screenshot({ path: path.join(artifacts, `${engine}-390-reduced-height-form.png`), animations: 'disabled' });
    await page.locator('.inquiry-close').tap();
    await page.setViewportSize(viewport);
    await assertUnlocked(page);
    summary.reducedHeightForms++;
  }
  summary.touchJourneys++;
}

async function runEngine(engine) {
  currentCase = `${engine} browser startup`;
  const browser = engine === 'chromium'
    ? await chromium.launch({ executablePath: await chromiumExecutable(), headless: true, args: ['--no-sandbox'] })
    : await webkit.launch({ headless: true, ...(process.env.WEBKIT_EXECUTABLE_PATH ? { executablePath: process.env.WEBKIT_EXECUTABLE_PATH } : {}) });
  summary.browserVersions[engine] = browser.version();
  let page;
  try {
    for (const viewport of viewports) {
      const { defaultBrowserType: _defaultBrowserType, ...device } = devices[engine === 'webkit' ? 'iPhone 13' : 'Pixel 5'];
      const context = await browser.newContext({ ...device, viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      await context.addInitScript(() => {
        window.__mobileTrustedTouchEvents = 0;
        document.addEventListener('touchstart', event => { if (event.isTrusted) window.__mobileTrustedTouchEvents++; }, { passive: true });
        document.addEventListener('pointerdown', event => { if (event.isTrusted && event.pointerType === 'touch') window.__mobileTrustedTouchEvents++; }, { passive: true });
      });
      await context.route('**/*', async route => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.origin !== base.origin) {
          summary.externalRequests.push(url.origin);
          await route.abort('blockedbyclient'); return;
        }
        if (request.method() !== 'GET' && request.method() !== 'HEAD') {
          if (url.pathname === '/api/inquiries' && request.method() === 'POST') {
            summary.mockedSubmissions++;
            await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ id: '00000000-0000-4000-8000-000000000321' }) });
          } else await route.abort('blockedbyclient');
          return;
        }
        await route.continue();
      });
      page = await context.newPage();
      imageResponses.set(page, new Map());
      page.on('response', response => { if (response.request().resourceType() === 'image') imageResponses.get(page).set(response.url(), response.status()); });
      page.setDefaultTimeout(12_000);
      page.on('pageerror', error => summary.errors.push(error.message));
      page.on('console', message => { if (message.type() === 'error' && /violates|content security policy|hydration|minified react error/i.test(message.text())) summary.errors.push(message.text().replace(/data:[^\s'"]+/g, 'data:[omitted]').slice(0, 500)); });
      for (const [market, paths] of Object.entries(routes)) {
        for (const [index, pathname] of paths.entries()) {
          currentCase = `${engine} ${viewport.width}×${viewport.height} ${market} ${pageKinds[index]}`;
          await settled(page, pathname, market);
          if (!summary.touchCapabilities[engine]) summary.touchCapabilities[engine] = await page.evaluate(() => ({
            maxTouchPoints: navigator.maxTouchPoints, touchEvents: 'ontouchstart' in window,
            coarsePointer: matchMedia('(pointer: coarse)').matches, anyCoarsePointer: matchMedia('(any-pointer: coarse)').matches,
            hoverNone: matchMedia('(hover: none)').matches,
          }));
          await layout(page);
          if (index <= 2) assert.equal(await page.locator('.material-entry').count(), index === 2 ? 2 : 3, `${currentCase}: buying from GAS excludes intact preforms`);
          if (index === 5) {
            assert.equal(await page.locator('.inner-hero .hero-actions button').count(), 1, 'Intact preforms have one seller action');
            assert.equal(await page.locator('#contact button').count(), 1, 'Intact preforms closing action stays seller-only');
            assert.equal(await page.locator('.material-inquiry').count(), 0, 'Related material links do not introduce buyer actions on the preform offer page');
          }
          if ((viewport.width === 390 && (index === 0 || market === 'si')) || (viewport.width === 320 && market === 'de')) {
            await fullPageCapture(page, `${engine}-${viewport.width}-${market}-${pageKinds[index]}.png`);
          }
          if (viewport.width === 390 && index === 5) {
            await materialRole(page, 'sell', 'preforms', undefined, page.locator('.inner-hero .hero-actions button').first());
            await materialRole(page, 'sell', 'preforms', undefined, page.locator('#contact button').first());
          } else if (viewport.width === 390 && index >= 3) {
            await materialRole(page, 'buy', pageKinds[index]);
            await materialRole(page, 'sell', pageKinds[index]);
          } else if (viewport.width === 390 && index >= 1) {
            await materialRole(page, pageKinds[index], 'regrind', undefined, page.locator('.material-inquiry').nth(1));
            if (index === 1) await materialRole(page, 'sell', 'preforms', undefined, page.locator('.material-inquiry').nth(2));
          } else if (viewport.width === 390) {
            await materialRole(page, 'sell', '', undefined, page.locator('.hero-actions button').nth(0));
            await materialRole(page, 'buy', '', undefined, page.locator('.hero-actions button').nth(1));
          }
          summary.layouts++;
        }
      }
      await touchJourney(page, engine, viewport);
      if (viewport.width === 320) {
        for (const market of Object.keys(routes)) {
          for (const utility of ['/privacy', '/photo-credits', '/admin', '/mobile-qa-page-does-not-exist']) {
            currentCase = `${engine} 320 ${market} ${utility}`;
            await settled(page, utility, market, utility.includes('does-not-exist') ? 404 : 200);
            await layout(page, { utility: true });
            summary.utilityPages++;
          }
        }
      }
      console.log(`${engine}: ${viewport.width}×${viewport.height} touch layouts and navigation/dialog journey passed.`);
      await context.close();
    }
    summary.engines.push(engine);
  } catch (error) {
    if (page && !page.isClosed()) await page.screenshot({ path: path.join(artifacts, `${engine}-failure.png`), animations: 'disabled' }).catch(() => {});
    throw new Error(`${currentCase}: ${error.message}`, { cause: error });
  } finally { await browser.close(); }
}

try {
  for (const engine of engines) await runEngine(engine);
  assert.deepEqual(summary.externalRequests, [], 'No external requests were made by the local mobile fixture');
  assert.deepEqual(summary.errors, [], 'No browser runtime, hydration or CSP errors');
  summary.passed = true;
  console.log(`${summary.layouts} touch-emulated layouts, ${summary.utilityPages} utility/error pages, ${summary.materialRoleChecks} material/role checks and ${summary.touchJourneys} sticky-menu/inquiry journeys passed across ${summary.engines.join(', ')}. Public country/language choosers are absent. This is browser emulation, not physical-device testing; no hosted writes occurred.`);
} catch (error) {
  summary.failure = { case: currentCase, message: error.message.slice(0, 1500) };
  throw error;
} finally {
  summary.finishedAt = new Date().toISOString();
  await writeFile(path.join(artifacts, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
}
