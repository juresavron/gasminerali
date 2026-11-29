import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { main as prepare } from './cloudflare.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);

// Initial code upload only. Domain ownership, collisions and attachment are
// performed separately with the authorized Cloudflare account connection.
// Refuse this path once a public custom domain is attached to this Worker.
async function uploadInitial() {
  await prepare(['prepare']);
  const release = join(root, '.wrangler/release');
  const config = JSON.parse(await readFile(join(release, 'wrangler.json'), 'utf8'));
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token || !/^[a-f0-9]{32}$/.test(config.account_id ?? '') || config.name !== 'gas-minerali'
    || config.workers_dev !== false || config.preview_urls !== false) {
    throw new Error('Initial upload requires the validated private Gas Minerali target.');
  }
  const url = new URL('https://api.cloudflare.com/client/v4/accounts/' + config.account_id + '/workers/domains');
  url.searchParams.set('service', config.name);
  const response = await fetch(url, { headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' }, redirect: 'error', signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error('Cannot verify that the initial Worker has no custom domains.');
  const body = await response.json();
  if (body?.success !== true || !Array.isArray(body.result) || body.result.length
    || (body.errors !== null && (!Array.isArray(body.errors) || body.errors.length))
    || (body.result_info?.total_count !== undefined && body.result_info.total_count !== 0)) {
    throw new Error('Initial upload requires an empty custom-domain binding set.');
  }
  const uploadConfig = join(release, 'upload.wrangler.json');
  await writeFile(uploadConfig, JSON.stringify({ ...config, routes: [] }, null, 2) + '\n', { mode: 0o600 });
  const wrangler = join(dirname(require.resolve('wrangler/package.json')), 'bin/wrangler.js');
  await new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, [wrangler, 'deploy', '--config', uploadConfig, '--env-file', join(release, 'empty.env'), '--strict'], {
      cwd: root, stdio: 'inherit',
      env: { ...process.env, XDG_CONFIG_HOME: join(root, '.wrangler/config'), WRANGLER_LOG_PATH: join(root, '.wrangler/logs'), WRANGLER_SEND_METRICS: 'false', CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false', CLOUDFLARE_INCLUDE_PROCESS_ENV: 'false' },
    });
    child.once('error', () => reject(new Error('Initial upload could not start.')));
    child.once('close', code => code === 0 ? resolvePromise() : reject(new Error('Initial upload failed.')));
  });
  console.log('Initial Worker code uploaded. Public custom domains still require verified account-side attachment.');
}
uploadInitial().catch(error => { console.error(error.message); process.exitCode = 1; });
