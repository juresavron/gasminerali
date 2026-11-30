import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { main as prepare } from './cloudflare.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);

/** Code-only releases require the complete existing production domain set. */
export function assertExistingDomains(config, body) {
  const planned = config.routes?.map(route => route.custom_domain === true ? route.pattern : null);
  if (config.name !== 'gas-minerali' || !/^[a-f0-9]{32}$/.test(config.account_id ?? '')
    || config.workers_dev !== false || config.preview_urls !== false
    || !Array.isArray(planned) || !planned.length || planned.includes(null) || new Set(planned).size !== planned.length
    || body?.success !== true || !Array.isArray(body.result)
    || (body.errors !== null && (!Array.isArray(body.errors) || body.errors.length))
    || body.result_info?.total_count !== planned.length || body.result.length !== planned.length
    || new Set(body.result.map(domain => domain.hostname)).size !== planned.length
    || body.result.some(domain => !planned.includes(domain.hostname) || domain.service !== config.name
      || domain.environment !== 'production' || domain.enabled !== true || domain.previews_enabled !== false)) {
    throw new Error('Version upload requires an exact, enabled production custom-domain set; review domain changes separately.');
  }
}

async function uploadVersion() {
  await prepare(['prepare']);
  const release = join(root, '.wrangler/release');
  const configPath = join(release, 'wrangler.json');
  const config = JSON.parse(await readFile(configPath, 'utf8'));
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token) throw new Error('A build secret is required for version upload.');
  const url = new URL(`https://api.cloudflare.com/client/v4/accounts/${config.account_id}/workers/domains`);
  url.searchParams.set('service', config.name);
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, redirect: 'error', signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error('Cannot verify the existing Worker domain set.');
  assertExistingDomains(config, await response.json());
  const wrangler = join(dirname(require.resolve('wrangler/package.json')), 'bin/wrangler.js');
  // Version uploads do not apply triggers (routes, domains or schedules).
  // Promotion uses the version deployment API after reviewing build results.
  await new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, [wrangler, 'versions', 'upload', '--config', configPath, '--env-file', join(release, 'empty.env')], {
      cwd: root, stdio: 'inherit',
      env: { ...process.env, XDG_CONFIG_HOME: join(root, '.wrangler/config'), WRANGLER_LOG_PATH: join(root, '.wrangler/logs'), WRANGLER_SEND_METRICS: 'false', CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false', CLOUDFLARE_INCLUDE_PROCESS_ENV: 'false' },
    });
    child.once('error', () => reject(new Error('Version upload could not start.')));
    child.once('close', code => code === 0 ? resolvePromise() : reject(new Error('Version upload failed.')));
  });
  console.log('Worker version uploaded. Review the build, then promote that exact version; domain triggers are unchanged.');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  uploadVersion().catch(error => { console.error(error.message); process.exitCode = 1; });
}
