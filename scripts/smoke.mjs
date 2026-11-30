import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const base = process.env.SMOKE_BASE_URL || 'http://localhost:3000';
const baseUrl = new URL(base);
if (!['http:', 'https:'].includes(baseUrl.protocol) || !['localhost', '127.0.0.1', '[::1]'].includes(baseUrl.hostname)
  || baseUrl.username || baseUrl.password || baseUrl.pathname !== '/' || baseUrl.search || baseUrl.hash) {
  throw new Error('Smoke checks require a loopback root URL. Hosted inquiry endpoints are not supported by this local test fixture.');
}
const requireStrictCsp = process.env.REQUIRE_STRICT_CSP === 'true';
const nonces = new Set();
function checkPolicy(response, html) {
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.match(response.headers.get('cache-control') ?? '', /no-store/);
  const csp = response.headers.get('content-security-policy') ?? '';
  const nonce = csp.match(/script-src[^;]*'nonce-([^']+)'/)?.[1];
  if (requireStrictCsp) assert.ok(nonce, 'Built Worker enforces nonced script policy');
  if (!nonce) return;
  assert.doesNotMatch(csp.match(/script-src[^;]*/)?.[0] ?? '', /unsafe-inline|unsafe-eval/);
  assert.ok(!nonces.has(nonce), 'Each HTML response uses a fresh nonce');
  nonces.add(nonce);
  for (const tag of html.matchAll(/<script\b[^>]*>/g)) {
    assert.ok(tag[0].includes(`nonce="${nonce}"`), `SSR script carries the response nonce: ${tag[0].slice(0,160)}`);
  }
  assert.ok(html.includes(`property="csp-nonce" content="${nonce}"`), 'Client navigation can restore the SSR nonce');
}
const routes = {
  si: ['/prodaja-pet','/nakup-pet','/materiali/pet-kosmici','/materiali/mlete-predoblike'],
  it: ['/vendere-pet','/acquistare-pet','/materiali/scaglie-pet','/materiali/macinato-preforme'],
  hu: ['/pet-eladas','/pet-vasarlas','/anyagok/pet-pehely','/anyagok/eloforma-daralek'],
  hr: ['/prodaja-pet','/kupnja-pet','/materijali/pet-pahuljice','/materijali/mljevene-predforme'],
  cz: ['/prodej-pet','/nakup-pet','/materialy/pet-vlocky','/materialy/drt-z-preforem'],
  sk: ['/predaj-pet','/nakup-pet','/materialy/pet-vlocky','/materialy/drt-z-predforiem'],
  rs: ['/prodaja-pet','/kupovina-pet','/materijali/pet-pahuljice','/materijali/mlevene-predforme'],
  at: ['/pet-verkaufen','/pet-kaufen','/materialien/pet-flakes','/materialien/preform-mahlgut'],
  de: ['/pet-verkaufen','/pet-kaufen','/materialien/pet-flakes','/materialien/preform-mahlgut'],
  global: ['/sell-pet','/buy-pet','/materials/pet-flakes','/materials/preform-regrind'],
};
const preformsRoutes = {"si": "/materiali/pet-predoblike", "it": "/materiali/preforme-pet", "hu": "/anyagok/pet-eloformak", "hr": "/materijali/pet-predforme", "cz": "/materialy/pet-predlisky", "sk": "/materialy/pet-predlisky", "rs": "/materijali/pet-predforme", "at": "/materialien/pet-preforms", "de": "/materialien/pet-preforms", "global": "/materials/pet-preforms"};
for (const [market, path] of Object.entries(preformsRoutes)) routes[market].push(path);
let ssrCount = 0;
for (const [market, paths] of Object.entries(routes)) {
  for (const path of ['/', ...paths]) {
    const response = await fetch(`${base}${path}?market=${market}`);
    assert.equal(response.status, 200, `${market} ${path}`);
    const html = await response.text();
    checkPolicy(response, html);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `One SSR H1: ${market} ${path}`);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /name="description" content="[^\"]+"/);
    assert.match(html, /noindex, nofollow/);
    assert.doesNotMatch(html, /<link[^>]+rel="canonical"/);
    assert.doesNotMatch(html, /FAQPage/, 'Removed FAQ must not remain in structured data');
    assert.doesNotMatch(html, /class="[^"]*\bmarket-(?:trigger|dialog|options)\b/, 'Market-specific pages do not render a country/language chooser');
    ssrCount++;
  }
}
const missing = await fetch(`${base}/does-not-exist?market=it`);
assert.equal(missing.status,404);
assert.match(missing.headers.get('x-robots-tag') ?? '', /noindex/);
assert.match(missing.headers.get('cache-control') ?? '', /no-store/);
assert.match(await missing.text(), /Pagina non trovata/);
assert.equal((await fetch(`${base}/materials/does-not-exist`)).status,404);
assert.match(await (await fetch(`${base}/robots.txt`)).text(), /Disallow: \//);
assert.doesNotMatch(await (await fetch(`${base}/sitemap.xml`)).text(), /<url>/);
const post = (body, headers = {}) => fetch(`${base}/api/inquiries`,{method:'POST',headers:{'content-type':'application/json',...headers},body});
assert.equal((await post('{}',{'origin':'https://untrusted.example'})).status,403);
assert.equal((await post('{bad')).status,400);
assert.equal((await post('{}')).status,400);
assert.equal((await post(JSON.stringify({notes:'x'.repeat(33_000)}))).status,413);
assert.equal((await fetch(base)).status,200,'Server remains healthy after an oversized request');
if (requireStrictCsp) {
  assert.equal((await fetch(`${base}/%61pi/inquiries`, {method:'POST',body:'x'.repeat(33_000)})).status,413,'Encoded paths cannot evade the boundary body limit');
  assert.equal((await fetch(base)).status,200,'Worker remains healthy after an encoded oversized request');
  const wrongMethod = await fetch(base, {method:'POST',body:'{}'});
  assert.equal(wrongMethod.status,405,'Unused framework POST surface stays closed');
  assert.match(wrongMethod.headers.get('x-robots-tag') ?? '', /noindex/);
  const head = await fetch(base,{method:'HEAD'});
  assert.equal(head.status,200); assert.equal(await head.text(),'');
}

await mkdir('test-results',{recursive:true});
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  headless:true, args:['--no-sandbox','--disable-gpu'],
});
const errors = [];
try {
  const page = await browser.newPage({viewport:{width:1440,height:1000}});
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{ if(message.type()==='error' && /content security policy|violates.*directive/i.test(message.text())) errors.push(message.text()); });
  await page.goto(base,{waitUntil:'networkidle'});
  assert.equal(await page.locator('.market-trigger,.market-dialog,.market-options').count(),0,'Header and footer have no country/language selector');
  await page.getByRole('button',{name:'Prodajte nam PET',exact:true}).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  await dialog.locator('[name="company"]').fill('Smoke PET Supplier');
  await dialog.locator('[name="contactName"]').fill('Test Contact');
  await dialog.locator('[name="email"]').fill('supplier@example.invalid');
  await dialog.locator('[name="country"]').selectOption('IT');
  await dialog.locator('[name="material"]').selectOption('regrind');
  await dialog.locator('[name="quantityTonnes"]').fill('25');
  await dialog.locator('[name="frequency"]').selectOption('one-off');
  await dialog.locator('[name="location"]').fill('Trieste');
  await dialog.locator('[name="timing"]').fill('Ready next week');
  await dialog.locator('[name="color"]').selectOption('clear');
  await dialog.locator('[name="application"]').selectOption('preform-manufacturer');
  const actualResponse = page.waitForResponse(r=>r.url().includes('/api/inquiries') && r.request().method()==='POST');
  await dialog.locator('button[type="submit"]').click();
  assert.equal((await actualResponse).status(),503,'Unconfigured intake must fail honestly');
  await dialog.getByRole('alert').waitFor();
  assert.equal(await dialog.locator('[name="company"]').inputValue(),'Smoke PET Supplier');
  assert.equal(await dialog.locator('[name="frequency"]').inputValue(),'one-off');
  assert.equal(await dialog.locator('[name="location"]').inputValue(),'Trieste');
  await page.screenshot({path:'test-results/inquiry.png'});
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>document.activeElement?.textContent),'Prodajte nam PET');

  // Browser confirmation behavior is tested with a clearly isolated HTTP stub;
  // database persistence/permissions are exercised separately by test:db.
  let submitted;
  await page.route(/\/api\/inquiries(?:\?.*)?$/,async route=>{
    submitted=route.request().postDataJSON();
    await route.fulfill({status:201,contentType:'application/json',body:JSON.stringify({id:'00000000-0000-0000-0000-000000000099'})});
  });
  await page.getByRole('button',{name:'Kupite PET pri nas',exact:true}).first().click();
  await dialog.locator('[name="company"]').fill('Smoke Film Buyer');
  await dialog.locator('[name="contactName"]').fill('Test Contact');
  await dialog.locator('[name="email"]').fill('buyer@example.invalid');
  await dialog.locator('[name="country"]').selectOption('DE');
  await dialog.locator('[name="material"]').selectOption('flakes');
  await dialog.locator('[name="quantityTonnes"]').fill('12.5');
  await dialog.locator('[name="color"]').selectOption('light-blue');
  await dialog.locator('[name="application"]').selectOption('film');
  await dialog.locator('button[type="submit"]').click();
  await dialog.getByRole('status').waitFor();
  assert.equal(submitted.role,'buy');assert.equal(submitted.application,'film');assert.equal(submitted.quantityTonnes,12.5);assert.equal(submitted.frequency,'to-confirm');
  await page.keyboard.press('Escape');
  // Tenant routing remains native-language even though visitors no longer
  // choose a market through the public interface.
  await page.goto(`${base}/?market=it`,{waitUntil:'networkidle'});
  assert.match(await page.locator('html').getAttribute('lang'),/^it/);
  await page.locator('.main-nav').getByRole('link').nth(1).click();
  await page.waitForURL(/vendere-pet\?market=it/);
  assert.match(await page.locator('h1').innerText(),/PET/);

  for (const [role,path] of [['sell',routes.it[0]],['buy',routes.it[1]]]) {
    await page.goto(`${base}${path}?market=it`,{waitUntil:'networkidle'});
    await page.locator('.header-contact').click();
    assert.equal(new URL(page.url()).pathname,path,'Header contact retains the commercial landing page');
    assert.equal(new URL(page.url()).hash,'#contact');
    assert.equal(await page.locator('#contact button').count(),1,'Trade landing has one closing action');
    await page.locator('#contact button').click();
    const applicationOptions = page.getByRole('dialog').locator('[name=application]');
    assert.equal(await applicationOptions.locator(`option[value="${role==='sell'?'bottler':'film'}"]`).count(),1,'Closing inquiry follows the landing page role');
    await page.keyboard.press('Escape');
    await page.locator('.material-inquiry').nth(1).click();
    assert.equal(await page.getByRole('dialog').locator('[name=material]').inputValue(),'regrind');
    assert.equal(await page.getByRole('dialog').locator(`[name=application] option[value="${role==='sell'?'bottler':'film'}"]`).count(),1,'Catalogue inquiry follows the landing page role');
    await page.keyboard.press('Escape');
  }

  for(const width of [320,390,768,1440]) {
    await page.setViewportSize({width,height:900});
    for(const market of Object.keys(routes)) {
      await page.goto(`${base}/?market=${market}`,{waitUntil:'networkidle'});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`No overflow ${market} @${width}`);
      assert.equal(await page.locator('.market-trigger,.market-dialog,.market-options').count(),0,`No market chooser ${market} @${width}`);
    }
  }
  await page.setViewportSize({width:320,height:640});
  await page.goto(`${base}/?market=si`,{waitUntil:'networkidle'});
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'main','Skip link moves keyboard focus into content');
  await page.setViewportSize({width:390,height:844});await page.goto(base,{waitUntil:'networkidle'});
  await page.locator('.mobile-toggle').click();
  assert.equal(await page.locator('.mobile-toggle').getAttribute('aria-expanded'),'true');
  await page.locator('.main-nav').getByRole('link').nth(2).click();
  await page.waitForURL(/nakup-pet/);
  await page.goto(`${base}/admin`,{waitUntil:'networkidle'});
  // A production build may contain its public Supabase configuration even
  // while this runner disables the server's local intake bindings. Verify
  // its actual entry state without submitting any hosted credentials.
  const entry=page.getByRole('heading',{name:/^(Portal še ni povezan\.|Dobrodošli nazaj\.)$/});
  await entry.waitFor();
  const configuredEntry=(await entry.innerText())==='Dobrodošli nazaj.';
  assert.equal(await page.locator('input[type="password"]').count(),configuredEntry?1:0,'The login fields match the actual browser configuration');
  assert.equal(await page.locator('.workspace-sidebar').count(),0,'Private workspace is not visible before authentication');
  await page.setViewportSize({width:1440,height:1000});await page.goto(base,{waitUntil:'networkidle'});
  assert.equal(await page.locator('.material-panel').count(),3,'Two supply forms and purchase-only preforms are visible');
  assert.equal(await page.evaluate(()=>document.querySelector('#contact').getBoundingClientRect().top<document.querySelector('.blog-preview').getBoundingClientRect().top),true,'Commercial journeys appear before the blog');
  assert.equal(await page.locator('.material-inquiry').count(),0,'Home material entries focus on discovery');
  assert.equal(await page.locator('a[href*="#process"]').count(),0,'No orphan process navigation');
  await page.locator('.material-card-link').nth(1).click();
  await page.waitForURL(/mlete-predoblike/);
  assert.equal(await page.locator('.material-panel').count(),2,'Detail page links to the other two material categories');
  assert.match(await page.locator('.material-panel h3 a').first().getAttribute('href'),/pet-kosmici/);
  assert.equal(await page.locator('.specification-prompts li').count(),5,'Material lot prompts remain on detail pages');
  await page.locator('.material-card-link').first().click();
  await page.waitForURL(/pet-kosmici/);
  await page.getByRole('button',{name:'Kupite PET pri nas',exact:true}).first().click();
  assert.equal(await page.getByRole('dialog').locator('[name=material]').inputValue(),'flakes','Related detail route preserves the right material');
  await page.keyboard.press('Escape');
  await page.goto(`${base}${routes.si[3]}?market=si`,{waitUntil:'networkidle'});
  await page.getByRole('button',{name:'Prodajte nam PET',exact:true}).first().click();
  assert.equal(await page.getByRole('dialog').locator('[name=material]').inputValue(),'regrind','Seller inquiry preserves selected material');
  await page.keyboard.press('Escape');
  await page.locator('#contact').getByRole('button',{name:'Kupite PET pri nas',exact:true}).click();
  assert.equal(await page.getByRole('dialog').locator('[name=material]').inputValue(),'regrind','Closing inquiry remains scoped to the detail page material');
  await page.keyboard.press('Escape');
  await page.goto(`${base}${preformsRoutes.si}?market=si`,{waitUntil:'networkidle'});
  assert.equal(await page.getByRole('button',{name:'Kupite PET pri nas',exact:true}).count(),0,'Intact preforms have no sales inquiry');
  await page.getByRole('button',{name:'Prodajte nam PET',exact:true}).first().click();
  assert.equal(await page.getByRole('dialog').locator('[name=material]').inputValue(),'preforms','Preform suppliers keep their material selected');
  await page.keyboard.press('Escape');
  await page.goto(base,{waitUntil:'networkidle'});
  await page.locator('.hero-image').evaluate(image=>image.decode());
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await page.evaluate(()=>document.fonts.ready);
  await page.locator('.site-header').waitFor();
  await page.screenshot({path:'test-results/desktop.png',fullPage:true,timeout:60000,animations:'disabled'});
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:'test-results/mobile.png',fullPage:true,timeout:60000,animations:'disabled'});
  assert.deepEqual(errors,[],'No browser runtime/hydration errors');
  console.log(`${ssrCount} SSR pages, API validation, both form flows, native-language routing without a market chooser, 40 responsive layouts and admin setup state passed.`);
} finally {await browser.close();}
