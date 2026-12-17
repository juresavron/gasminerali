import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.UI_BASE_URL ?? 'http://127.0.0.1:3001';
assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname), 'Use the isolated local fixture.');
const markets = { si: 'PET plastika', it: 'Plastica PET', hu: 'PET műanyag', hr: 'PET plastika', cz: 'PET plast', sk: 'PET plast', rs: 'PET plastika', at: 'PET-Kunststoff', de: 'PET-Kunststoff' };
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true });
let layouts = 0;
const buyerUpdates = {
  si: { material: '/materiali/pet-kosmici', buy: '/nakup-pet', sell: '/prodaja-pet', topic: 'Reciklirani PET kosmiči' },
  hr: { material: '/materijali/pet-pahuljice', buy: '/kupnja-pet', sell: '/prodaja-pet', topic: 'Reciklirane PET pahuljice' },
  cz: { material: '/materialy/pet-vlocky', buy: '/nakup-pet', topic: 'Recyklované PET vločky' },
  hu: { material: '/anyagok/pet-pehely', buy: '/pet-vasarlas', sell: '/pet-eladas', topic: 'Újrahasznosított PET-pehely' },
};
const preformUpdates = {
  hr: { sell: '/prodaja-pet', material: '/materijali/pet-predforme' },
  it: { sell: '/vendere-pet', material: '/materiali/preforme-pet' },
  cz: { sell: '/prodej-pet', material: '/materialy/pet-predlisky' },
};
const worksheetMaterials = {
  si: '/materiali/pet-kosmici', it: '/materiali/scaglie-pet', hu: '/anyagok/pet-pehely', hr: '/materijali/pet-pahuljice',
  cz: '/materialy/pet-vlocky', sk: '/materialy/pet-vlocky', rs: '/materijali/pet-pahuljice', at: '/materialien/pet-flakes', de: '/materialien/pet-flakes',
};
try {
  for (const [market, term] of Object.entries(markets)) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const route of ['/', '/buy-pet']) {
      const url = `${base}${route}?market=${market}`;
      // The buying guide and search heading must exist before JavaScript runs.
      const response = await page.request.get(url);
      assert.equal(response.status(), 200);
      const html = await response.text();
      assert.ok(html.includes('id="pet-guide-heading"'), `${market}/${route}: server-rendered guide`);
      const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]?.replace(/<[^>]+>/g, '') ?? '';
      assert.ok(heading.toLocaleLowerCase().includes(term.toLocaleLowerCase().replace(/a$/, '')), `${market}/${route}: search heading`);
      await page.goto(url, { waitUntil: 'networkidle' });
      assert.equal(await page.locator('h1').count(), 1);
      assert.match(await page.locator('meta[name="robots"]').getAttribute('content'), /noindex/, 'Local fixture stays unindexed');
      const guide = page.locator('.pet-guide');
      if (route === '/') {
        assert.match(await guide.innerText(), /rPET/);
        const buy = guide.locator('a').first();
        assert.ok((await buy.getAttribute('href')).endsWith(`?market=${market}`), 'Links retain preview market');
        await buy.click();
        await page.locator('.pet-guide-questions').waitFor();
        await page.goto(url, { waitUntil: 'networkidle' });
      } else {
        assert.equal(await guide.locator('dt').count(), 3);
        assert.match(await guide.innerText(), /FCA/);
        assert.match(await guide.innerText(), /DAP/);
        assert.equal(await page.locator('#materials a[href*="pet-preforms"], #materials a[href*="pet-predoblike"], #materials a[href*="pet-predforme"]').count(), 0, 'Intact preforms are not offered for sale');
        await page.locator('.inner-hero button').first().click();
        await page.locator('[name="material"]').waitFor();
        await page.keyboard.press('Escape');
      }
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${market}/${route}/${width}: document overflow`);
        const outside = await page.locator('h1, .pet-guide h2, .pet-guide p, .pet-guide a, .pet-guide dt, .pet-guide dd').evaluateAll(elements => elements.filter(element => {
          const r = element.getBoundingClientRect();
          return r.left < -1 || r.right > innerWidth + 1;
        }).map(element => element.tagName));
        assert.deepEqual(outside, [], `${market}/${route}/${width}: text overflow`);
        layouts++;
        if (market === 'si' && [390, 1440].includes(width) && process.env.AUDIT_SCREENSHOTS === '1') {
          await mkdir('test-results/audit-visual', { recursive: true });
          await page.locator('.pet-guide').screenshot({ path: `test-results/audit-visual/pet-guide-${route === '/' ? 'home' : 'buy'}-${width === 390 ? 'mobile' : 'desktop'}.jpg`, type: 'jpeg', quality: 80 });
        }
      }
    }
    const update = buyerUpdates[market];
    if (update) {
      await page.goto(`${base}/materials/pet-flakes?market=${market}`, { waitUntil: 'networkidle' });
      assert.equal(await page.locator('h1').innerText(), update.topic);
      for (const path of [update.buy, update.sell].filter(Boolean)) {
        assert.equal(await page.locator(`[aria-labelledby="regional-material-heading"] a[href="${path}?market=${market}"]`).count(), 1);
      }
      await page.goto(`${base}/blog/pet-flakes-quality?market=${market}`, { waitUntil: 'networkidle' });
      assert.equal(await page.locator(`.blog-article-body a[href="${update.material}?market=${market}"]`).count(), 1);
      await page.locator('.blog-sidebar-material button').click();
      const buyerMaterial = page.locator('[name="material"]');
      await buyerMaterial.waitFor();
      assert.equal(await buyerMaterial.inputValue(), 'flakes');
      assert.equal(await buyerMaterial.locator('option[value="preforms"]').count(), 0);
      await page.keyboard.press('Escape');
    }
    const preformUpdate = preformUpdates[market];
    if (preformUpdate) {
      await page.goto(`${base}/materials/pet-preforms?market=${market}`, { waitUntil: 'networkidle' });
      assert.equal(await page.locator(`[aria-labelledby="regional-material-heading"] a[href="${preformUpdate.sell}?market=${market}"]`).count(), 1);
      await page.goto(`${base}/blog/selling-pet-preforms?market=${market}`, { waitUntil: 'networkidle' });
      for (const path of [preformUpdate.material, preformUpdate.sell]) {
        assert.equal(await page.locator(`.blog-article-body a[href="${path}?market=${market}"]`).count(), 1);
      }
      await page.locator('.blog-sidebar-material button').click();
      const supplierMaterial = page.locator('[name="material"]');
      await supplierMaterial.waitFor();
      assert.equal(await supplierMaterial.inputValue(), 'preforms');
      await page.keyboard.press('Escape');
    }
    if (market === 'hu') {
      await page.goto(`${base}/blog/preform-regrind?market=hu`, { waitUntil: 'networkidle' });
      for (const path of ['/anyagok/eloforma-daralek', '/anyagok/pet-pehely', '/pet-vasarlas', '/pet-eladas']) {
        assert.equal(await page.locator(`.blog-article-body a[href="${path}?market=hu"]`).count(), 1);
      }
      await page.locator('.blog-sidebar-material button').click();
      const material = page.locator('[name="material"]');
      await material.waitFor();
      assert.equal(await material.inputValue(), 'regrind');
      assert.equal(await material.locator('option[value="preforms"]').count(), 0);
      await page.keyboard.press('Escape');
    }
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(`${base}/blog/pet-lot-sampling?market=${market}`, { waitUntil: 'networkidle' });
    const worksheet = page.locator('#lot-acceptance-checklist');
    assert.equal(await worksheet.locator('ol > li').count(), 5);
    assert.equal(await worksheet.locator(`a[href="${worksheetMaterials[market]}?market=${market}"]`).count(), 1);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${market}: worksheet mobile overflow`);
    const downloadLink = worksheet.locator('a[download]');
    assert.equal(await downloadLink.getAttribute('download'), `pet-lot-acceptance-${market}.csv`);
    const csvUrl = await downloadLink.getAttribute('href');
    assert.match(csvUrl, /^data:text\/csv;charset=utf-8,/);
    const csv = decodeURIComponent(csvUrl.slice(csvUrl.indexOf(',') + 1));
    assert.ok(csv.startsWith('\uFEFF"') && csv.split('\r\n').length === 7);
    if (market === 'si') {
      const [download] = await Promise.all([page.waitForEvent('download'), downloadLink.click()]);
      assert.equal(download.suggestedFilename(), 'pet-lot-acceptance-si.csv');
      assert.equal(await readFile(await download.path(), 'utf8'), csv);
    }
    assert.deepEqual(errors, [], `${market}: browser errors`);
    await page.close();
  }
  console.log(`PET search content: 18 server-rendered pages, 9 buyer journeys, 8 localized guide enquiry journeys and ${layouts} responsive layouts passed.`);
  console.log('PET lot acceptance: 9 localized mobile worksheets and the blank CSV download passed.');
} finally { await browser.close(); }
