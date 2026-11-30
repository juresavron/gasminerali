import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.UI_BASE_URL ?? 'http://127.0.0.1:3001';
assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname), 'Use a local test fixture.');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true });
const markets = ['si', 'it', 'hu', 'hr', 'cz', 'sk', 'rs', 'at', 'de'];
let layouts = 0;
try {
  for (const market of markets) {
    const page = await browser.newPage();
    await page.clock.install({ time: new Date('2026-11-30T12:00:00Z') });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}/?market=${market}`, { waitUntil: 'networkidle' });
    const offer = page.locator('#current-offers');
    await offer.waitFor();
    assert.equal(await offer.locator('article').count(), 1);
    assert.equal(await offer.locator('time').getAttribute('datetime'), '2026-11-30');
    assert.match(await offer.innerText(), /22 t/);
    assert.match(await offer.innerText(), /FCA \/ DAP/);
    await offer.locator('img').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('.offer-photo img')?.naturalWidth > 0);
    assert.ok(await offer.locator('figcaption').innerText());
    assert.equal(await page.locator('.main-nav a[href*="#current-offers"]').count(), 1);

    for (const width of [320, 390, 768, 1201, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${market}/${width}: page overflow`);
      const outside = await offer.locator('h3, dd, button, img').evaluateAll(elements => elements.filter(element => {
        const rect = element.getBoundingClientRect();
        return rect.left < -1 || rect.right > innerWidth + 1;
      }).map(element => element.tagName));
      assert.deepEqual(outside, [], `${market}/${width}: offer overflow`);
      if (width >= 1201) {
        const navFits = await page.locator('.main-nav').evaluate(nav => {
          const rect = nav.getBoundingClientRect();
          return Array.from(nav.children).every(a => a.getBoundingClientRect().left >= rect.left - 1 && a.getBoundingClientRect().right <= rect.right + 1);
        });
        assert.ok(navFits, `${market}/${width}: navigation overflow`);
      }
      if (market === 'si' && [390, 1440].includes(width) && process.env.AUDIT_SCREENSHOTS === '1') {
        await mkdir('test-results/audit-visual', { recursive: true });
        await offer.screenshot({ path: `test-results/audit-visual/offers-${width === 390 ? 'mobile' : 'desktop'}.jpg`, type: 'jpeg', quality: 80 });
      }
      layouts++;
    }

    await offer.locator('button').click();
    await page.locator('[name="material"]').waitFor();
    assert.equal(await page.locator('[name="material"]').inputValue(), 'regrind');
    assert.equal(await page.locator('[name="quantityTonnes"]').inputValue(), '22');
    assert.equal(await page.locator('[name="color"]').inputValue(), 'clear');
    assert.match(await page.locator('[name="notes"]').inputValue(), /FCA \/ DAP/);
    await page.keyboard.press('Escape');

    // Open pages retain the absolute date after the business day changes.
    if (market === 'si') {
      assert.match(await offer.locator('.offer-published').innerText(), /Objavljeno danes/);
      await page.clock.setSystemTime(new Date('2026-12-01T00:00:00Z'));
      await page.clock.runFor(60_001);
      assert.doesNotMatch(await offer.locator('.offer-published').innerText(), /danes/);
    }
    await page.goto(`${base}/buy-pet?market=${market}`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('#current-offers article').count(), 1, `${market}: buyer offers`);
    assert.deepEqual(errors, [], `${market}: browser runtime errors`);
    await page.close();
  }
  console.log(`Current offers: ${layouts} responsive layouts, 9 prefilled enquiries, 9 buyer pages, material images and midnight date rollover passed.`);
} finally {
  await browser.close();
}
