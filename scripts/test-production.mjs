import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { access, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { createWriteStream, constants } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { constants as osConstants } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

// This runner owns both local servers. It never attaches to or stops a server
// supplied by the caller, and never uses hosted Supabase as a test fixture.
const repository = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const abort = new AbortController();
const owned = new Set();
let interruptedExitCode;

function integerSetting(name, fallback, minimum, maximum) {
  const raw = process.env[name] ?? String(fallback);
  if (!/^\d+$/.test(raw) || Number(raw) < minimum || Number(raw) > maximum) {
    throw new Error(`${name} must be an integer from ${minimum} to ${maximum}.`);
  }
  return Number(raw);
}

function signalGroup(entry, signal) {
  if (!entry.child.pid) return;
  try {
    if (process.platform === 'win32') entry.child.kill(signal);
    else process.kill(-entry.child.pid, signal);
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
}

function groupExists(entry) {
  if (!entry.child.pid) return false;
  if (process.platform === 'win32') return entry.result === undefined;
  try { process.kill(-entry.child.pid, 0); return true; }
  catch (error) { if (error.code === 'ESRCH') return false; throw error; }
}

async function stop(entry) {
  signalGroup(entry, 'SIGTERM');
  const deadline = Date.now() + 3_000;
  while (groupExists(entry) && Date.now() < deadline) await delay(100);
  if (groupExists(entry)) signalGroup(entry, 'SIGKILL');
  await Promise.race([entry.closed, delay(1_000)]);
  if (entry.log) await new Promise(resolve => entry.log.end(resolve));
  owned.delete(entry);
}

for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143]]) {
  process.once(signal, () => {
    interruptedExitCode = code;
    abort.abort(new Error(`Production validation interrupted by ${signal}.`));
  });
}
abort.signal.addEventListener('abort', () => {
  for (const entry of owned) {
    try { signalGroup(entry, 'SIGTERM'); } catch { /* The final cleanup retries and reports failure. */ }
  }
});

async function assertPortFree(port) {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', error => reject(new Error(
      `Local port ${port} is unavailable (${error.code}). No existing process was stopped. ` +
      'Choose unused PRODUCTION_TEST_PORT and ADMIN_TEST_PORT values.',
    )));
    server.listen({ host: '127.0.0.1', port, exclusive: true }, resolve);
  });
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}

async function executableBrowser() {
  const { chromium } = await import('playwright');
  const candidates = process.env.CHROMIUM_PATH
    ? [process.env.CHROMIUM_PATH]
    : ['/usr/bin/chromium', '/usr/bin/chromium-browser', chromium.executablePath()];
  for (const candidate of candidates) {
    try { await access(candidate, constants.X_OK); return candidate; } catch { /* Try the next installed browser. */ }
  }
  throw new Error('Chromium is missing. Run npx playwright install --with-deps chromium, or set CHROMIUM_PATH.');
}

function start(label, args, environment, logFile) {
  abort.signal.throwIfAborted();
  const child = spawn(process.execPath, args, {
    cwd: repository,
    detached: process.platform !== 'win32',
    stdio: logFile ? ['ignore', 'pipe', 'pipe'] : ['ignore', 'inherit', 'inherit'],
    env: environment,
    windowsHide: true,
  });
  const entry = { label, child, result: undefined, log: logFile ? createWriteStream(logFile) : undefined };
  owned.add(entry);
  entry.closed = new Promise(resolve => {
    child.once('error', error => { entry.result = { code: 1, error }; resolve(entry.result); });
    child.once('close', (code, signal) => {
      entry.result ??= { code: code ?? (signal ? 128 + (osConstants.signals[signal] ?? 0) : 1), signal };
      resolve(entry.result);
    });
  });
  if (entry.log) {
    entry.log.on('error', error => abort.abort(new Error(`Cannot write ${label} diagnostics: ${error.message}`)));
    for (const stream of [child.stdout, child.stderr]) stream.on('data', chunk => entry.log.write(chunk));
  }
  return entry;
}

async function waitReady(entry, base, timeout) {
  const deadline = Date.now() + timeout;
  let observation = 'No HTTP response yet.';
  while (Date.now() < deadline) {
    abort.signal.throwIfAborted();
    if (entry.result) throw new Error(`${entry.label} exited during startup (${entry.result.code}). See its log in ${runDirectory}.`);
    try {
      const response = await fetch(base, { signal: AbortSignal.any([abort.signal, AbortSignal.timeout(1_500)]) });
      const html = await response.text();
      observation = `Last readiness response: HTTP ${response.status}.`;
      if (response.ok && /<h1[\s>]/.test(html) && /PET/.test(html) && /Gas Minerali/i.test(html)) return;
    } catch (error) { abort.signal.throwIfAborted(); observation = error.name; }
    await delay(200, undefined, { signal: abort.signal });
  }
  throw new Error(`${entry.label} did not become ready within ${timeout}ms. ${observation} Logs: ${runDirectory}`);
}

async function runScript(script, environment, timeout, services) {
  console.log(`Running ${script}`);
  const logFile = path.join(runDirectory, `${path.basename(script, '.mjs')}.log`);
  const entry = start(script, [path.join(repository, script)], environment, logFile);
  let timer;
  try {
    const result = await Promise.race([
      entry.closed,
      ...services.map(service => service.closed.then(() => {
        throw new Error(`${service.label} exited while ${script} was running. Logs: ${runDirectory}`);
      })),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`${script} exceeded ${timeout}ms.`)), timeout); }),
    ]);
    abort.signal.throwIfAborted();
    if (result.code !== 0) {
      const error = new Error(`${script} failed with exit ${result.code}. Logs: ${runDirectory}`);
      error.exitCode = result.code;
      throw error;
    }
  } finally {
    clearTimeout(timer);
    await stop(entry);
    // Keep complete diagnostics locally, while bounding browser error output
    // (for example CSP messages containing an entire base64-encoded font).
    const output = await readFile(logFile, 'utf8').catch(() => '');
    const tail = output.trim().replace(/data:[^\s'"]+/g, 'data:[omitted]')
      .split('\n').slice(-18).map(line => line.length > 700 ? `${line.slice(0, 700)}…` : line).join('\n');
    if (tail) console.log(tail);
  }
}

function assertResponseHeaders(response, context) {
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff', `${context}: nosniff`);
  assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin', `${context}: referrer policy`);
  assert.match(response.headers.get('x-robots-tag') ?? '', /noindex/, `${context}: local previews stay unindexed`);
  assert.match(response.headers.get('cache-control') ?? '', /no-store/, `${context}: no local/error caching`);
  const csp = response.headers.get('content-security-policy') ?? '';
  assert.match(csp, /object-src 'none'/, `${context}: object policy`);
  assert.match(csp, /base-uri '(?:self|none)'/, `${context}: base policy`);
  assert.match(csp, /frame-ancestors '(?:self|none)'/, `${context}: frame policy`);
}

async function checkWorkerBoundary(base) {
  const request = (pathname, options = {}) => fetch(new URL(pathname, base), {
    ...options, signal: AbortSignal.any([abort.signal, AbortSignal.timeout(10_000)]),
  });
  const first = await request('/');
  assert.equal(first.status, 200);
  assertResponseHeaders(first, 'Home');
  const policy = first.headers.get('content-security-policy') ?? '';
  assert.match(policy, /script-src[^;]*'nonce-[A-Za-z0-9+/_=-]+'/, 'Built HTML has a script nonce policy');
  assert.doesNotMatch(policy.match(/script-src[^;]*/)?.[0] ?? '', /'unsafe-inline'|'unsafe-eval'/, 'Scripts retain CSP verification');
  await first.arrayBuffer();

  // Every POST below is invalid before any database call. The valid intake in
  // smoke also runs with deliberately unusable LOCAL runtime bindings below.
  const jsonHeaders = { 'content-type': 'application/json' };
  const probes = [
    ['Malformed JSON', '/api/inquiries', { method: 'POST', headers: jsonHeaders, body: '{bad' }, 400],
    ['Invalid payload', '/api/inquiries', { method: 'POST', headers: jsonHeaders, body: '{}' }, 400],
    ['Foreign origin', '/api/inquiries', { method: 'POST', headers: { ...jsonHeaders, origin: 'https://untrusted.example.invalid' }, body: '{}' }, 403],
    ['Wrong content type', '/api/inquiries', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: '{}' }, 415],
    ['Oversized payload', '/api/inquiries', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ notes: 'x'.repeat(33_000) }) }, 413],
    ['Health after 413', '/', {}, 200],
    ['Unknown page', '/production-review-route-that-does-not-exist', {}, 404],
    ['Unsupported intake method', '/api/inquiries', {}, 405],
  ];
  for (const [label, pathname, options, status] of probes) {
    const response = await request(pathname, options);
    assert.equal(response.status, status, label);
    assertResponseHeaders(response, label);
    if (status === 405) assert.match(response.headers.get('allow') ?? '', /POST/);
    await response.arrayBuffer();
  }
  console.log('Built Worker status, CSP/security headers and health-after-413 probes passed.');
}

const suiteFailures = [];
async function runSuite(script, environment, timeout, services) {
  try { await runScript(script, environment, timeout, services); }
  catch (error) {
    if (abort.signal.aborted || services.some(service => service.result)) throw error;
    suiteFailures.push(error.message);
    console.error(`Browser suite failed; continuing independent checks: ${error.message}`);
  }
}
let runDirectory;
try {
  const scope = process.env.PRODUCTION_TEST_SCOPE || 'all';
  assert.ok(['all', 'admin'].includes(scope), 'PRODUCTION_TEST_SCOPE supports all or admin.');
  const workerPort = integerSetting('PRODUCTION_TEST_PORT', 3001, 1, 65_535);
  const adminPort = integerSetting('ADMIN_TEST_PORT', 3002, 1, 65_535);
  const startupTimeout = integerSetting('PRODUCTION_STARTUP_TIMEOUT_MS', 60_000, 1_000, 180_000);
  const scriptTimeout = integerSetting('PRODUCTION_SCRIPT_TIMEOUT_MS', 300_000, 1_000, 900_000);
  const mobileTimeout = integerSetting('PRODUCTION_MOBILE_TIMEOUT_MS', 900_000, 1_000, 1_200_000);
  assert.notEqual(workerPort, adminPort, 'Worker and admin fixture need different ports.');
  const portChecks = await Promise.allSettled([assertPortFree(workerPort), assertPortFree(adminPort)]);
  for (const check of portChecks) if (check.status === 'rejected') throw check.reason;
  await access(path.join(repository, 'dist/server/wrangler.json'));
  const browserPath = await executableBrowser();
  await mkdir(path.join(repository, '.wrangler/production-tests'), { recursive: true });
  runDirectory = await mkdtemp(path.join(repository, '.wrangler/production-tests/run-'));
  for (const subdirectory of ['xdg', 'logs', 'state']) await mkdir(path.join(runDirectory, subdirectory));
  const emptyEnvFile = path.join(runDirectory, 'empty.env');
  await writeFile(emptyEnvFile, '# Isolated local test fixture; no credentials.\n');
  const adminConfig = path.join(runDirectory, 'admin-vite.config.mjs');
  await writeFile(adminConfig, `import baseConfig from ${JSON.stringify(path.join(repository, 'vite.config.ts'))};\n` +
    `export default async environment => {\n` +
    `  const config = await (typeof baseConfig === 'function' ? baseConfig(environment) : baseConfig);\n` +
    `  return { ...config, cacheDir: ${JSON.stringify(path.join(runDirectory, 'vite-cache'))}, clearScreen: false };\n` +
    `};\n`);

  const environment = { ...process.env };
  for (const name of Object.keys(environment)) if (/^(?:VITE_)?SUPABASE_/i.test(name)) delete environment[name];
  Object.assign(environment, {
    CHROMIUM_PATH: browserPath,
    VITE_SUPABASE_URL: '', VITE_SUPABASE_PUBLISHABLE_KEY: '', VITE_SUPABASE_ANON_KEY: '',
    VITE_MARKET_DOMAINS: '{}',
    // Invalid, non-secret markers make resolveServerSupabaseConfig fail closed
    // rather than falling back to a possibly configured browser build.
    SUPABASE_URL: 'disabled-for-local-production-tests',
    SUPABASE_PUBLISHABLE_KEY: 'disabled-for-local-production-tests',
    XDG_CONFIG_HOME: path.join(runDirectory, 'xdg'),
    WRANGLER_LOG_PATH: path.join(runDirectory, 'logs'),
    WRANGLER_SEND_METRICS: 'false',
    CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false',
    CLOUDFLARE_INCLUDE_PROCESS_ENV: 'false',
    BROWSER: 'none',
  });
  const workerBase = `http://127.0.0.1:${workerPort}`;
  const adminBase = `http://127.0.0.1:${adminPort}`;
  const wrangler = path.join(path.dirname(require.resolve('wrangler/package.json')), 'bin/wrangler.js');
  const worker = start('Built Cloudflare Worker', [wrangler, 'dev',
    '--config', path.join(repository, 'dist/server/wrangler.json'), '--local',
    '--ip', '127.0.0.1', '--port', String(workerPort), '--inspector-port', '0',
    '--infer-origin-from-routes=false', '--show-interactive-dev-session=false',
    '--env-file', emptyEnvFile, '--persist-to', path.join(runDirectory, 'state'),
    '--var', 'SUPABASE_URL:disabled-for-local-production-tests',
    '--var', 'SUPABASE_PUBLISHABLE_KEY:disabled-for-local-production-tests',
  ], environment, path.join(runDirectory, 'worker.log'));
  await waitReady(worker, workerBase, startupTimeout);
  console.log(`Owned built Worker ready at ${workerBase}. Diagnostic logs: ${runDirectory}`);
  await checkWorkerBoundary(workerBase);
  await runSuite('scripts/test-pet-search.mjs', { ...environment, UI_BASE_URL: workerBase }, scriptTimeout, [worker]);
  await runSuite('scripts/test-offers-ui.mjs', { ...environment, UI_BASE_URL: workerBase }, scriptTimeout, [worker]);
  await runSuite('scripts/test-commercial-pages.mjs', { ...environment, UI_BASE_URL: workerBase }, scriptTimeout, [worker]);
  if (scope === 'all') {
  await runSuite('scripts/smoke.mjs', { ...environment, SMOKE_BASE_URL: workerBase, REQUIRE_STRICT_CSP: 'true' }, scriptTimeout, [worker]);
  await runSuite('scripts/test-inquiry-ui.mjs', { ...environment, UI_BASE_URL: workerBase, SMOKE_BASE_URL: workerBase }, scriptTimeout, [worker]);
  await runSuite('scripts/test-newsletter-ui.mjs', { ...environment, UI_BASE_URL: workerBase }, scriptTimeout, [worker]);
  await runSuite('scripts/test-mobile-ui.mjs', { ...environment, MOBILE_TEST_BASE_URL: workerBase }, mobileTimeout, [worker]);
  } else console.log('Admin-only validation: public browser suites are not repeated in this run.');

  // Admin's approved module replacement is a Vite DEV fixture. It must never
  // become a debug seam in a deployed client bundle or count as hosted Auth.
  await assertPortFree(adminPort);
  const vite = path.join(path.dirname(require.resolve('vite/package.json')), 'bin/vite.js');
  const admin = start('Isolated Vite admin fixture', [vite, 'dev', '--config', adminConfig, '--host', '127.0.0.1', '--port', String(adminPort), '--strictPort', '--bypass-lock'],
    { ...environment, NODE_ENV: 'development' }, path.join(runDirectory, 'admin-vite.log'));
  await waitReady(admin, adminBase, startupTimeout);
  console.log(`Admin module-mock scenarios use owned DEV fixture ${adminBase}; not the production bundle.`);
  await runSuite('scripts/test-admin-ui.mjs', { ...environment, ADMIN_TEST_BASE_URL: adminBase, UI_BASE_URL: adminBase, SMOKE_BASE_URL: adminBase }, scriptTimeout, [worker, admin]);
  if (suiteFailures.length) throw new Error(`${suiteFailures.length} browser suites failed:\n${suiteFailures.join('\n')}`);
  console.log(scope === 'all' ? 'Built Worker smoke, inquiry and touch-browser UI passed. Isolated DEV admin mocks passed. Hosted persistence and release readiness are separate checks.' : 'Built Worker boundary and isolated DEV admin mocks passed. Public browser suites were not repeated in this run.');
} catch (error) {
  console.error(error.message);
  process.exitCode = interruptedExitCode ?? error.exitCode ?? 1;
} finally {
  const cleanup = await Promise.allSettled([...owned].map(stop));
  if (cleanup.some(result => result.status === 'rejected')) {
    console.error('An owned test process could not be fully stopped. Check the local diagnostic logs.');
    process.exitCode ||= 1;
  }
  if (interruptedExitCode) process.exitCode = interruptedExitCode;
}
