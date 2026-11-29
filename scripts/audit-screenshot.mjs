import { mkdir } from 'node:fs/promises';
export async function auditScreenshot(page, name, locator) {
  if (process.env.AUDIT_SCREENSHOTS !== '1') return;
  await mkdir('test-results/audit-visual', { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await (locator || page).screenshot({ path: `test-results/audit-visual/${name}.jpg`, type: 'jpeg', quality: 58, animations: 'disabled' });
}
