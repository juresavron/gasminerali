import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Isolated frontend regressions: every inquiry POST is intercepted. These
// checks do not establish hosted database persistence or send real inquiries.
const base = process.env.UI_BASE_URL || process.env.SMOKE_BASE_URL || 'http://localhost:3000';
const target = new URL(base);
assert.ok(['localhost', '127.0.0.1', '[::1]', '::1'].includes(target.hostname), 'Use a local development server');
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reference = '00000000-0000-0000-0000-000000000099';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
});

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.clock.install();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    window.__inquiryPiiStorageWrites = [];
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (String(value).includes('Regression PET')) window.__inquiryPiiStorageWrites.push(key);
      return original.call(this, key, value);
    };
  });

  let scenario = 'unavailable';
  let releaseHeld;
  const requests = [];
  await page.route(/\/api\/inquiries(?:\?.*)?$/, async route => {
    requests.push({ payload: route.request().postDataJSON(), key: route.request().headers()['idempotency-key'] });
    if (scenario === 'network-error') return route.abort('failed');
    if (scenario === 'held') {
      await new Promise(resolve => { releaseHeld = resolve; });
      try { await route.abort('aborted'); } catch { /* the component may already have aborted */ }
      return;
    }
    const status = scenario === 'unavailable' ? 503 : scenario === 'rate-limited' ? 429 : 201;
    const body = scenario === 'unavailable' ? { error: 'intake_unavailable' }
      : scenario === 'rate-limited' ? { error: 'rate_limited' }
      : { id: scenario === 'malformed' ? 'not-a-receipt' : reference };
    return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  });

  await page.goto(base, { waitUntil: 'networkidle' });
  const trigger = page.locator('.hero-actions button').first();
  const dialog = page.getByRole('dialog');
  await page.evaluate(() => {
    document.body.style.overflow = 'scroll';
    document.querySelector('footer').inert = true;
  });
  await trigger.click();
  await dialog.waitFor();
  await page.waitForFunction(() => document.activeElement?.matches('.inquiry-heading h2'));
  assert.equal(await dialog.locator('button[type=submit]').evaluate(button => button.form === document.querySelector('.inquiry-dialog form')), true, 'Persistent action remains associated with the native form');
  assert.equal(await page.locator('main').evaluate(element => element.inert), true);
  assert.equal(await page.evaluate(() => document.documentElement.style.overflowY), 'hidden', 'The root remains locked');
  assert.equal(await page.evaluate(() => document.body.style.overflow), await page.evaluate(() => CSS.supports('overflow', 'clip') ? 'clip' : 'scroll'), 'Body is clipped without creating a scrolling ancestor');
  await trigger.evaluate(element => element.focus());
  assert.equal(await dialog.evaluate(element => element.contains(document.activeElement)), true, 'Background cannot take focus');
  const close = dialog.locator('.inquiry-close');
  await close.focus();
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(() => document.activeElement?.type), 'submit');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement?.className), 'inquiry-close');

  const company = dialog.locator('[name=company]');
  await company.fill('Regression PET retained only in the form');
  const privacyLink = dialog.locator('.inquiry-privacy-link');
  assert.equal(await privacyLink.getAttribute('target'), '_blank');
  assert.ok((await privacyLink.getAttribute('rel')).split(' ').includes('noopener'));
  assert.ok((await privacyLink.getAttribute('rel')).split(' ').includes('noreferrer'));
  assert.match(await privacyLink.getAttribute('aria-label'), /novem zavihku/);
  const privacyPopup = page.waitForEvent('popup');
  await privacyLink.click();
  const popup = await privacyPopup;
  await popup.waitForLoadState('domcontentloaded');
  assert.equal(new URL(popup.url()).pathname, '/privacy');
  await popup.close();
  await page.bringToFront();
  assert.equal(await company.inputValue(), 'Regression PET retained only in the form', 'Reading the notice must not discard entries');
  await company.scrollIntoViewIfNeeded();
  const companyBox = await company.boundingBox();
  await page.mouse.move(companyBox.x + 20, companyBox.y + 20);
  await page.mouse.down();
  await page.mouse.move(5, 5);
  await page.mouse.up();
  assert.equal(await dialog.isVisible(), true, 'Dragging from the form onto the backdrop must not discard entries');
  await page.mouse.click(5, 5);
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => document.body.style.overflow), 'scroll');
  assert.equal(await page.locator('main').evaluate(element => element.inert), false);
  assert.equal(await page.locator('footer').evaluate(element => element.inert), true, 'Restore pre-existing inert state');
  await page.evaluate(() => { document.querySelector('footer').inert = false; document.body.style.overflow = ''; });
  await trigger.click();
  await dialog.waitFor();
  assert.equal(await company.inputValue(), '', 'Closing the form discards contact details');

  const fill = async ({ material = 'regrind', application = 'preform-manufacturer' } = {}) => {
    for (const [name, value] of Object.entries({ company: 'Regression PET', contactName: 'Test Contact', email: 'regression@example.invalid', quantityTonnes: '24', location: 'Test collection site', timing: 'Next week', notes: 'Isolated frontend regression' })) {
      await dialog.locator(`[name=${name}]`).fill(value);
    }
    for (const [name, value] of Object.entries({ country: 'IT', material, color: 'clear', application, frequency: 'one-off' })) {
      await dialog.locator(`[name=${name}]`).selectOption(value);
    }
  };
  await fill();
  await company.fill('   ');
  await dialog.locator('button[type=submit]').click();
  assert.equal(requests.length, 0, 'Whitespace-only required text must not be submitted');
  assert.equal(await company.inputValue(), '');
  await company.fill('Regression PET');
  await dialog.locator('[name=email]').fill('name@local');
  await dialog.locator('button[type=submit]').click();
  assert.equal(requests.length, 0, 'Email validation agrees with the public API');
  await dialog.locator('[name=email]').fill('a..b@example.invalid');
  await dialog.locator('button[type=submit]').click();
  assert.equal(requests.length, 0, 'Apply the same dot-atom validation as the API');
  assert.match(await dialog.locator('[name=email]').evaluate(element => element.validationMessage), /veljaven poslovni/);
  await dialog.locator('[name=email]').fill('regression@example.invalid');
  assert.equal(await dialog.locator('[name=email]').evaluate(element => element.validity.customError), false, 'Editing the address clears stale custom validity');
  for (const value of ['-1', '1000001']) {
    await dialog.locator('[name=quantityTonnes]').fill(value);
    await dialog.locator('button[type=submit]').click();
    assert.equal(requests.length, 0, 'Reject out-of-range quantities');
  }
  await dialog.locator('[name=quantityTonnes]').fill('24');

  await dialog.locator('form').evaluate(form => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
  await dialog.getByRole('alert').waitFor();
  await page.waitForFunction(() => document.activeElement?.className === 'inquiry-error', undefined, { timeout: 2000 });
  assert.equal(requests.length, 1, 'Same-tick duplicate submissions must send one request');
  assert.match(requests[0].key, uuid);
  assert.equal(await page.evaluate(() => document.activeElement?.className), 'inquiry-error');
  assert.equal(await company.inputValue(), 'Regression PET');
  assert.equal(await dialog.locator('[name=location]').inputValue(), 'Test collection site');

  scenario = 'malformed';
  await dialog.locator('button[type=submit]').click();
  await page.waitForFunction(() => document.querySelector('.inquiry-error') && document.querySelector('form')?.getAttribute('aria-busy') === 'false');
  assert.equal(requests.length, 2);
  assert.equal(requests[1].key, requests[0].key, 'Retry keeps the idempotency key');
  assert.equal(await dialog.getByRole('status').count(), 0, 'Malformed HTTP 201 cannot claim success');

  await dialog.locator('[name=notes]').fill('Changed isolated frontend regression');
  scenario = 'network-error';
  await dialog.locator('button[type=submit]').click();
  await page.waitForFunction(() => document.querySelector('.inquiry-error') && document.querySelector('form')?.getAttribute('aria-busy') === 'false');
  assert.equal(requests.length, 3);
  assert.notEqual(requests[2].key, requests[1].key, 'Changed payload gets a new key');
  assert.equal(await company.inputValue(), 'Regression PET');
  assert.equal(await dialog.getByRole('status').count(), 0);

  scenario = 'rate-limited';
  await dialog.locator('button[type=submit]').click();
  await page.waitForFunction(() => document.querySelector('.inquiry-error')?.textContent?.includes('Preveč poskusov'));
  assert.equal(requests.length, 4);
  assert.equal(requests[3].key, requests[2].key);
  assert.equal(await company.inputValue(), 'Regression PET');

  scenario = 'accepted';
  await dialog.locator('button[type=submit]').click();
  await dialog.getByRole('status').waitFor();
  assert.equal(requests.length, 5);
  assert.equal(requests[4].key, requests[3].key);
  assert.equal(requests[4].payload.material, 'regrind');
  assert.equal(requests[4].payload.quantityTonnes, 24);
  assert.equal(requests[4].payload.frequency, 'one-off');
  assert.equal(await dialog.locator('form').count(), 0, 'Remove contact fields after confirmed receipt');
  assert.match(await dialog.getByRole('status').innerText(), new RegExp(reference));
  assert.equal(await dialog.locator('.inquiry-heading p').count(), 0);
  for (const [width, height] of [[320, 740], [820, 390]]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(({ width, height }) => {
      const overlay = document.querySelector('.inquiry-overlay');
      const visualHeight = visualViewport?.height ?? innerHeight;
      const completion = document.querySelector('.inquiry-receipt-footer button')?.getBoundingClientRect();
      const scroller = document.querySelector('.inquiry-scroll')?.getBoundingClientRect();
      return innerWidth === width && innerHeight === height && overlay
        && Math.abs(parseFloat(overlay.style.getPropertyValue('--inquiry-viewport-height')) - visualHeight) <= 1
        && overlay.classList.contains('inquiry-compact') === (visualHeight <= 500)
        && completion && scroller && completion.top >= 0 && completion.bottom <= height && scroller.height >= 100;
    }, { width, height }, { timeout: 2000 });
    const completion = await dialog.locator('.inquiry-receipt-footer button').boundingBox();
    assert.ok(completion.y >= 0 && completion.y + completion.height <= height, 'Receipt completion stays visible');
    assert.ok((await dialog.locator('.inquiry-scroll').boundingBox()).height >= 100);
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => document.activeElement === document.querySelector('.hero-actions button')), true);

  await trigger.click();
  await fill();
  scenario = 'held';
  const requestStarted = page.waitForRequest(request => request.url().includes('/api/inquiries') && request.method() === 'POST');
  await dialog.locator('button[type=submit]').click();
  await requestStarted;
  assert.equal(await dialog.locator('form').getAttribute('aria-busy'), 'true');
  assert.equal(await dialog.locator('button[type=submit]').isDisabled(), true);
  assert.equal(await dialog.locator('.inquiry-spinner').count(), 1);
  const aborted = page.waitForEvent('requestfailed', { predicate: request => request.url().includes('/api/inquiries') });
  await page.keyboard.press('Escape');
  await aborted;
  releaseHeld?.();
  await dialog.waitFor({ state: 'hidden' });
  await trigger.click();
  assert.equal(await company.inputValue(), '');
  assert.equal(await dialog.getByRole('status').count(), 0, 'Late cancelled responses cannot restore a closed submission');

  await fill();
  const timedRequestStarted = page.waitForRequest(request => request.url().includes('/api/inquiries') && request.method() === 'POST');
  await dialog.locator('button[type=submit]').click();
  await timedRequestStarted;
  const timedRequestAborted = page.waitForEvent('requestfailed', { predicate: request => request.url().includes('/api/inquiries') });
  await page.clock.fastForward(20_001);
  await timedRequestAborted;
  await dialog.getByRole('alert').waitFor();
  releaseHeld?.();
  assert.equal(await dialog.locator('form').getAttribute('aria-busy'), 'false');
  assert.equal(await company.inputValue(), 'Regression PET', 'Timeout keeps contact details for a deliberate retry');
  assert.equal(await dialog.getByRole('status').count(), 0, 'Timeout cannot claim a confirmed receipt');

  for (const [width, height] of [[320, 844], [390, 844], [820, 390], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(({ width, height }) => {
      const overlay = document.querySelector('.inquiry-overlay');
      const visualHeight = visualViewport?.height ?? innerHeight;
      const close = document.querySelector('.inquiry-close')?.getBoundingClientRect();
      const action = document.querySelector('.inquiry-dialog button[type=submit]')?.getBoundingClientRect();
      const scroller = document.querySelector('.inquiry-scroll')?.getBoundingClientRect();
      return innerWidth === width && innerHeight === height && overlay
        && Math.abs(parseFloat(overlay.style.getPropertyValue('--inquiry-viewport-height')) - visualHeight) <= 1
        && overlay.classList.contains('inquiry-compact') === (visualHeight <= 500)
        && close && close.top >= 0 && close.bottom <= height
        && action && action.top >= 0 && action.bottom <= height
        && scroller && scroller.height >= (width >= 800 ? 160 : 100);
    }, { width, height }, { timeout: 2000 });
    const scroller = dialog.locator('.inquiry-scroll');
    const toolbar = dialog.locator('.inquiry-toolbar');
    const action = dialog.locator('button[type=submit]');
    const toolbarY = (await toolbar.boundingBox()).y;
    const closeY = (await close.boundingBox()).y;
    const actionY = (await action.boundingBox()).y;
    const fieldHeight = (await scroller.boundingBox()).height;
    assert.ok(fieldHeight >= (width >= 800 ? 160 : 100), `Usable field viewport ${width}x${height}`);
    assert.equal(await scroller.evaluate(element => element.scrollWidth > element.clientWidth), false, `No horizontal overflow ${width}`);
    assert.equal(await dialog.locator('.inquiry-grid').evaluateAll(grids => grids.every(element => [...element.querySelectorAll('input,select,textarea')].every(control => parseFloat(getComputedStyle(control).fontSize) >= 16))), true, 'Touch and short-landscape controls avoid iOS zoom');
    await scroller.evaluate(element => { element.scrollTop = element.scrollHeight; });
    assert.equal((await close.boundingBox()).y, closeY, 'Close control remains reachable');
    assert.equal((await toolbar.boundingBox()).y, toolbarY, 'Compact toolbar remains visible while fields scroll');
    assert.equal((await action.boundingBox()).y, actionY, 'Submit remains visible while fields scroll');
    assert.ok((await action.boundingBox()).y + (await action.boundingBox()).height <= height);
    assert.equal((await close.boundingBox()).width, 44);
    await scroller.evaluate(element => { element.scrollTop = 0; });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(() => innerWidth === 390 && innerHeight === 844
    && Math.abs(parseFloat(document.querySelector('.inquiry-overlay')?.style.getPropertyValue('--inquiry-viewport-height')) - (visualViewport?.height ?? innerHeight)) <= 1,
  undefined, { timeout: 2000 });
  await company.focus();
  await page.evaluate(() => {
    const viewport = window.visualViewport;
    window.__inquiryViewportDescriptors = {
      height: Object.getOwnPropertyDescriptor(viewport, 'height'),
      offsetTop: Object.getOwnPropertyDescriptor(viewport, 'offsetTop'),
    };
    Object.defineProperty(viewport, 'height', { configurable: true, get: () => 315 });
    Object.defineProperty(viewport, 'offsetTop', { configurable: true, get: () => 20 });
    viewport.dispatchEvent(new Event('resize'));
  });
  await page.waitForFunction(() => {
    const input = document.querySelector('.inquiry-dialog [name=company]')?.getBoundingClientRect();
    const fields = document.querySelector('.inquiry-scroll')?.getBoundingClientRect();
    return input && fields && fields.height >= 100 && input.top >= fields.top && input.bottom <= fields.bottom;
  }, undefined, { timeout: 2000 });
  const keyboardClose = await close.boundingBox();
  const keyboardAction = await dialog.locator('button[type=submit]').boundingBox();
  assert.ok(keyboardClose.y >= 20 && keyboardClose.y + keyboardClose.height <= 335);
  assert.ok(keyboardAction.y >= 20 && keyboardAction.y + keyboardAction.height <= 335, 'Action fits the reduced visual viewport');
  const keyboardFields = await dialog.locator('.inquiry-scroll').boundingBox();
  const keyboardInput = await company.boundingBox();
  assert.ok(keyboardFields.height >= 100, 'Keyboard leaves a usable field viewport');
  assert.ok(keyboardInput.y >= keyboardFields.y && keyboardInput.y + keyboardInput.height <= keyboardFields.y + keyboardFields.height, 'Focused field stays visible above the action footer after the keyboard resize');
  await page.evaluate(() => {
    const viewport = window.visualViewport;
    for (const [name, descriptor] of Object.entries(window.__inquiryViewportDescriptors)) {
      if (descriptor) Object.defineProperty(viewport, name, descriptor);
      else delete viewport[name];
    }
    delete window.__inquiryViewportDescriptors;
    viewport.dispatchEvent(new Event('resize'));
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await dialog.locator('.inquiry-primary').evaluate(element => getComputedStyle(element).transitionDuration), '0s');
  assert.deepEqual(await page.evaluate(() => window.__inquiryPiiStorageWrites), []);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('main').evaluate(element => element.inert), false);
  assert.equal(await page.evaluate(() => document.body.style.overflow), '');
  await page.setViewportSize({ width: 320, height: 640 });
  for (const market of ['si', 'global', 'it', 'hu', 'hr', 'cz', 'sk', 'rs', 'at', 'de']) {
    const marketUrl = new URL('/', base);
    marketUrl.searchParams.set('market', market);
    await page.goto(marketUrl.toString(), { waitUntil: 'networkidle' });
    await page.locator('.hero-actions button').first().click();
    assert.equal(await dialog.locator('.inquiry-section legend').count(), 3, market);
    assert.equal(await dialog.locator('[name=material] option').count(), 4, market);
    const privacyUrl = new URL(await dialog.locator('.inquiry-privacy-link').getAttribute('href'), base);
    assert.equal(privacyUrl.pathname, '/privacy');
    assert.equal(privacyUrl.searchParams.get('market'), market, 'Privacy notice preserves the selected preview market');
    assert.equal(await dialog.locator('.inquiry-scroll').evaluate(element => element.scrollWidth > element.clientWidth), false, market);
    assert.ok((await dialog.locator('.inquiry-scroll').boundingBox()).height > 100, `Usable field viewport in ${market}`);
    await page.keyboard.press('Escape');
  }
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.locator('.hero-actions button').nth(1).click();
  await fill({ material: 'flakes', application: 'film' });
  assert.equal(await dialog.locator('[name=material] option[value=preforms]').count(), 0, 'Buyers are not offered intact preforms');
  const beforeTamperedBuyer = requests.length;
  await dialog.locator('[name=material]').evaluate(select => {
    const forced = document.createElement('option');
    forced.value = 'preforms';
    forced.textContent = 'Forced invalid buyer choice';
    select.appendChild(forced);
    select.value = 'preforms';
  });
  await dialog.locator('button[type=submit]').click();
  assert.equal(requests.length, beforeTamperedBuyer, 'Buyer preforms are rejected even if the DOM is modified');
  assert.equal(await dialog.locator('[name=material]').inputValue(), '', 'Invalid buyer choice resets to required selection');
  await dialog.locator('[name=material]').selectOption('flakes');
  scenario = 'accepted';
  await dialog.locator('button[type=submit]').click();
  await dialog.getByRole('status').waitFor();
  assert.equal(requests.at(-1).payload.role, 'buy');
  assert.equal(requests.at(-1).payload.material, 'flakes');
  assert.equal(requests.at(-1).payload.application, 'film');
  await page.keyboard.press('Escape');
  await page.locator('.hero-actions button').first().click();
  await fill({ material: 'preforms' });
  await dialog.locator('button[type=submit]').click();
  await dialog.getByRole('status').waitFor();
  assert.equal(requests.at(-1).payload.role, 'sell');
  assert.equal(requests.at(-1).payload.material, 'preforms', 'Supplier offers can contain intact preforms');
  await page.keyboard.press('Escape');
  const touchContext = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  try {
    const touchPage = await touchContext.newPage();
    await touchPage.route(/\/api\/inquiries(?:\?.*)?$/, route => route.abort('blockedbyclient'));
    await touchPage.goto(base, { waitUntil: 'networkidle' });
    await touchPage.locator('.hero-actions button').first().click();
    await touchPage.getByRole('dialog').waitFor();
    assert.equal(await touchPage.getByRole('dialog').locator('.inquiry-grid').count(), 3);
    assert.equal(await touchPage.getByRole('dialog').locator('.inquiry-grid').evaluateAll(grids => grids.every(element => [...element.querySelectorAll('input,select,textarea')].every(control => parseFloat(getComputedStyle(control).fontSize) >= 16))), true, 'Coarse-pointer tablets use16px controls beyond phone breakpoints');
  } finally { await touchContext.close(); }
  assert.deepEqual(errors, []);
  console.log('Inquiry UI regressions passed: validation, synchronous duplicate guard, idempotent retries, malformed/network/429/503 responses, confirmed buyer/seller receipts, timeout/abort/unmount, memory-only contact state, privacy-link retention, inert/focus/backdrop restoration, persistent mobile actions, visual-viewport keyboard sizing,16px touch controls and all9language layouts. All POST responses were isolated HTTP mocks; hosted persistence was not tested.');
} finally {
  await browser.close();
}
