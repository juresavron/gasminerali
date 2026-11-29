import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';
import { validateProductionConfig } from './release-config.mjs';
import { parseMarketDomains } from '../src/tenants/domain-config.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const actions = new Set(['check', 'prepare', 'deploy']);

export function parseCloudflareAction(args) {
  if (args.length !== 1 || !actions.has(args[0])) {
    throw new Error('Choose exactly one Cloudflare action: check, prepare or deploy.');
  }
  return args[0];
}

/** Fixed diagnostics only: never reflect a credential or environment value. */
export function cloudflareTargetIssues(env, publish = false) {
  const issues = [];
  const accountId = env.CLOUDFLARE_ACCOUNT_ID?.trim();
  if (publish && !accountId) issues.push('CLOUDFLARE_ACCOUNT_ID is required for live publication.');
  else if (accountId && !/^[a-f0-9]{32}$/i.test(accountId)) issues.push('CLOUDFLARE_ACCOUNT_ID must be a valid 32-character account identifier.');
  if (publish && !env.CLOUDFLARE_API_TOKEN?.trim()) issues.push('CLOUDFLARE_API_TOKEN must be supplied through the process environment or secret settings for live publication.');
  return issues;
}

/** Publication is an explicit action; all other commands always use dry-run. */
export function wranglerArguments(action, configPath, outputPath, envFile) {
  if (!actions.has(action)) throw new Error('Unsupported Cloudflare action.');
  const args = ['deploy', '--config', configPath, '--env-file', envFile];
  if (action === 'deploy') args.push('--strict');
  else args.push('--dry-run', '--outdir', outputPath);
  return args;
}

function executable(packageName, script) {
  return join(dirname(require.resolve(`${packageName}/package.json`)), script);
}

function run(label, args, env) {
  console.log(label);
  return new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, args, { cwd: root, env, stdio: 'inherit', windowsHide: true });
    const stop = signal => { child.kill(signal); };
    const interrupt = () => stop('SIGINT');
    const terminate = () => stop('SIGTERM');
    process.once('SIGINT', interrupt);
    process.once('SIGTERM', terminate);
    const cleanup = () => { process.off('SIGINT', interrupt); process.off('SIGTERM', terminate); };
    child.once('error', () => { cleanup(); reject(new Error(`${label} could not start.`)); });
    child.once('close', code => {
      cleanup();
      if (code === 0) resolvePromise();
      else reject(new Error(`${label} failed; publication did not continue.`));
    });
  });
}

export async function main(args = process.argv.slice(2)) {
  const action = parseCloudflareAction(args);
  if (Number(process.versions.node.split('.')[0]) !== 24) throw new Error('Cloudflare preparation requires Node.js 24; use .nvmrc.');
  const publicEnv = loadEnv('production', root, ['VITE_', 'SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY', 'CLOUDFLARE_ACCOUNT_ID']);
  const targetEnv = { ...publicEnv, CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN };
  const issues = cloudflareTargetIssues(targetEnv, action === 'deploy');
  if (action !== 'check') {
    const readiness = validateProductionConfig(publicEnv);
    issues.push(...readiness.issues.map(issue => `${issue.variable}: ${issue.message}`));
  }
  if (issues.length) throw new Error(`Cloudflare ${action} is blocked:\n${issues.map(issue => `- ${issue}`).join('\n')}`);

  const workspace = join(root, '.wrangler');
  const output = join(workspace, action === 'check' ? 'check' : 'release');
  await mkdir(output, { recursive: true });
  const emptyEnv = join(output, 'empty.env');
  await writeFile(emptyEnv, '# Explicit empty Wrangler env file. Release values are resolved separately.\n', { mode: 0o600 });
  const env = {
    ...process.env, ...publicEnv,
    XDG_CONFIG_HOME: join(workspace, 'config'),
    WRANGLER_LOG_PATH: join(workspace, 'logs'),
    WRANGLER_SEND_METRICS: 'false',
    CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false',
    CLOUDFLARE_INCLUDE_PROCESS_ENV: 'false',
  };
  // Every release action builds from the exact validated production values.
  // A prior empty-config test build can never be published by this command.
  await run('Build Cloudflare Worker', [executable('vite', 'bin/vite.js'), 'build', '--mode', 'production'], env);
  await run('Typecheck', [executable('typescript', 'bin/tsc'), '--noEmit'], env);
  const builtConfigPath = join(root, 'dist/server/wrangler.json');
  let configPath = builtConfigPath;
  let deploymentConfig;
  if (action !== 'check') {
    const { createCloudflareProductionConfig } = await import('./cloudflare-config.mjs');
    configPath = join(output, 'wrangler.json');
    deploymentConfig = createCloudflareProductionConfig({
      baseConfig: JSON.parse(await readFile(builtConfigPath, 'utf8')),
      domains: parseMarketDomains(publicEnv.VITE_MARKET_DOMAINS), env: publicEnv,
      baseConfigPath: builtConfigPath, outputConfigPath: configPath,
      accountId: publicEnv.CLOUDFLARE_ACCOUNT_ID?.trim().toLowerCase() || undefined, includeWww: true,
    });
    await writeFile(configPath, JSON.stringify(deploymentConfig, null, 2) + '\n', { mode: 0o600 });
    console.log('Production domain plan:');
    for (const route of deploymentConfig.routes) console.log(`- ${route.pattern}`);
  }
  const bundlePath = join(output, 'bundle');
  await rm(bundlePath, { recursive: true, force: true });
  await run('Validate Worker upload bundle locally', [executable('wrangler', 'bin/wrangler.js'),
    ...wranglerArguments('prepare', configPath, bundlePath, emptyEnv)], env);
  if (action === 'check') {
    console.log('Cloudflare packaging check passed. This was a local dry run; production readiness is checked separately.');
    return;
  }
  await writeFile(join(output, 'plan.json'), JSON.stringify({
    preparedAt: new Date().toISOString(), worker: deploymentConfig.name,
    config: relative(root, configPath), domains: deploymentConfig.routes.map(route => route.pattern),
    workersDev: false, previewUrls: false,
  }, null, 2) + '\n', { mode: 0o600 });
  console.log(`Prepared configuration: ${relative(root, configPath)}`);
  console.log(`Prepared domain plan: ${relative(root, join(output, 'plan.json'))}`);
  if (action === 'prepare') {
    console.log('Local preparation complete. Account access, domain ownership, DNS conflicts and hosted services have not been verified.');
    return;
  }
  const { assertCloudflareRoutesSafe } = await import('./cloudflare-remote.mjs');
  console.log('Check Cloudflare zone ownership and existing custom domains/DNS before publication');
  await assertCloudflareRoutesSafe({
    accountId: publicEnv.CLOUDFLARE_ACCOUNT_ID.trim().toLowerCase(), token: process.env.CLOUDFLARE_API_TOKEN.trim(),
    workerName: deploymentConfig.name, hostnames: deploymentConfig.routes.map(route => route.pattern),
  });
  await run('Publish Cloudflare Worker and reviewed custom domains', [executable('wrangler', 'bin/wrangler.js'),
    ...wranglerArguments('deploy', configPath, bundlePath, emptyEnv)], env);
  console.log('Cloudflare publication completed. Verify live HTTPS, SEO, hosted receipt and authorized admin access using docs/CLOUDFLARE.md.');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch(error => { console.error(error instanceof Error ? error.message : 'Cloudflare operation failed.'); process.exitCode = 1; });
}
