import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.UI_BASE_URL ?? 'http://127.0.0.1:3001';
assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname), 'Use the isolated local fixture.');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true });
let layouts = 0;
let journeys = 0;
try {
  for (const market of ['si', 'it', 'hu', 'hr', 'cz', 'sk', 'rs', 'at', 'de']) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}/?market=${market}`, { waitUntil: 'networkidle' });
    const link = page.locator('.offer-content h3 a');
    const href = await link.getAttribute('href');
    assert.ok(href?.includes(`?market=${market}`), 'Offer link retains its preview market');
    const response = await page.request.get(new URL(href, base).href);
    assert.equal(response.status(), 200);
    const html = await response.text();
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1, 'Offer has a server-rendered heading');
    assert.match(html, /22 t/);
    assert.match(html, /noindex, nofollow/, 'Local offer remains nonindexable');
    await link.click();
    await page.locator('.offer-detail h1').waitFor();
    assert.equal(await page.locator('.offer-detail time').getAttribute('datetime'), '2026-11-30');
    assert.ok(await page.locator('.offer-photo figcaption').innerText());

    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${market}/${width}: offer overflow`);
      assert.deepEqual(await page.locator('.offer-detail h1, .offer-detail p, .offer-detail dd, .offer-detail button').evaluateAll(elements => elements.filter(element => {
        const r = element.getBoundingClientRect();
        return r.left < -1 || r.right > innerWidth + 1;
      }).map(element => element.tagName)), [], `${market}/${width}: offer content fits`);
      if (market === 'si' && width === 390 && process.env.AUDIT_SCREENSHOTS === '1') {
        await mkdir('test-results/audit-visual', { recursive: true });
        await page.locator('.offer-detail').screenshot({ path: 'test-results/audit-visual/pet-offer-detail-mobile.jpg', type: 'jpeg', quality: 80 });
      }
      layouts++;
    }
    for (const selector of ['.offer-detail-card button', '.offer-quote button']) {
      await page.locator(selector).click();
      await page.locator('[name="material"]').waitFor();
      assert.equal(await page.locator('[name="material"]').inputValue(), 'regrind');
      assert.equal(await page.locator('[name="quantityTonnes"]').inputValue(), '22');
      assert.equal(await page.locator('[name="color"]').inputValue(), 'clear');
      assert.match(await page.locator('[name="notes"]').inputValue(), /clear-preform-regrind-2026-11-30/);
      assert.equal(await page.locator('[name="material"] option[value="preforms"]').count(), 0, 'Whole preforms are not offered for sale');
      await page.keyboard.press('Escape');
      journeys++;
    }

    for (const slug of ['pet-flakes', 'preform-regrind', 'pet-preforms']) {
      await page.goto(`${base}/materials/${slug}?market=${market}`, { waitUntil: 'networkidle' });
      assert.equal(await page.locator('.material-details h3').count(), 3);
      assert.equal(await page.locator('.material-purchase-note').count(), slug === 'pet-preforms' ? 1 : 0);
      assert.equal(await page.locator('#current-offers').count(), slug === 'preform-regrind' ? 1 : 0);
      for (const width of [320, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${market}/${slug}/${width}: material overflow`);
        layouts++;
      }
      if (slug === 'pet-preforms') {
        await page.locator('.hero-actions button').click();
        await page.locator('[name="material"]').waitFor();
        assert.equal(await page.locator('[name="material"]').inputValue(), 'preforms');
        await page.keyboard.press('Escape');
        journeys++;
      }
    }
    const missing = await page.request.get(`${base}/offers/not-a-published-lot?market=${market}`);
    assert.equal(missing.status(), 404);
    assert.match(await missing.text(), /noindex/);
    assert.deepEqual(errors, [], `${market}: browser errors`);
    await page.close();
  }
  console.log(`Commercial pages: 9 SSR offers, ${layouts} responsive layouts, ${journeys} enquiry journeys and 9 unknown-lot 404s passed.`);
} finally { await browser.close(); }
