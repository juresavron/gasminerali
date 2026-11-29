// Isolated browser fixtures only: no live signup, email or hosted database.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { auditScreenshot } from './audit-screenshot.mjs';
const base=process.env.UI_BASE_URL||'http://localhost:3000';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-gpu']});
let checks=0;
try {
  for(const market of ['si','it','hu','hr','cz','sk','rs','at','de']) {
    const context=await browser.newContext({viewport:{width:390,height:844}});
    const page=await context.newPage();const calls=[];const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.route('**/api/newsletter/subscribe',route=>{calls.push(route.request().postDataJSON());return route.fulfill({status:calls.length===1?503:202,contentType:'application/json',body:JSON.stringify(calls.length===1?{error:'unavailable'}:{accepted:true})})});
    await page.goto(`${base}/?market=${market}`,{waitUntil:'networkidle'});
    for(const viewport of [{width:320,height:900},{width:390,height:844},{width:768,height:900},{width:1440,height:900}]) {
      await page.setViewportSize(viewport);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${market}: newsletter fits ${viewport.width}`);
      assert.ok(await page.locator('#newsletter-email').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=16));
      assert.ok((await page.locator('.newsletter-form button[type=submit]').boundingBox()).height>=48);
    }
    const consent=page.locator('.newsletter-consent input');assert.equal(await consent.isChecked(),false);
    if(market==='si') {
      await page.setViewportSize({width:390,height:844});
      await auditScreenshot(page,'newsletter-mobile',page.locator('.newsletter-panel'));
    }
    await page.locator('#newsletter-email').fill(`weekly-${market}@example.invalid`);
    await page.locator('.newsletter-form button[type=submit]').click();assert.equal(calls.length,0,'Consent is required before a request');
    await consent.check();await page.locator('.newsletter-form button[type=submit]').click();await page.locator('.newsletter-error').waitFor();
    assert.equal(await page.locator('#newsletter-email').inputValue(),`weekly-${market}@example.invalid`,'Failed submissions retain the email');
    assert.equal(await page.locator('.newsletter-success').count(),0,'Failure never becomes success');
    await page.locator('.newsletter-form button[type=submit]').click();await page.locator('.newsletter-success').waitFor();
    assert.equal(calls.length,2);assert.equal(calls[1].consent,true);assert.equal(calls[1].consentVersion,'weekly-pet-2026-11-29');assert.match(calls[1].unsubscribeToken,/^[a-f0-9]{64}$/);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errors,[]);checks++;await context.close();
  }
  const context=await browser.newContext({viewport:{width:320,height:900}});const page=await context.newPage();let unsubscribeCalls=0;
  await page.route('**/api/newsletter/unsubscribe',route=>{unsubscribeCalls++;assert.deepEqual(route.request().postDataJSON(),{token:'a'.repeat(64)});return route.fulfill({status:200,contentType:'application/json',body:'{"accepted":true}'})});
  await page.goto(`${base}/unsubscribe?market=it#token=${'a'.repeat(64)}`,{waitUntil:'networkidle'});assert.equal(unsubscribeCalls,0,'Opening or scanning a link does not unsubscribe');
  await page.locator('.newsletter-unsubscribe button[type=submit]').click();await page.locator('[role=status]').waitFor();assert.equal(unsubscribeCalls,1);assert.equal(new URL(page.url()).hash,'');
  await page.goto(`${base}/unsubscribe?market=si`,{waitUntil:'networkidle'});await page.getByRole('alert').waitFor();assert.equal(await page.locator('.newsletter-unsubscribe button[type=submit]').count(),0);checks++;await context.close();
  console.log(`${checks} newsletter UI scenarios passed: all nine markets, four widths, explicit consent, failure/retry and explicit unsubscribe. No hosted writes.`);
} finally {await browser.close()}
