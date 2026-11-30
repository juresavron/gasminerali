import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { parseMarketDomains } from '../src/tenants/domain-config.ts';
import { isProductionHostname, validateProductionConfig } from './release-config.mjs';

const WORKER_NAME = 'gas-minerali';
const runtimeKeys = new Set(['SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY']);
const copiedKeys = new Set([
  'compatibility_date', 'compatibility_flags', 'rules', 'no_bundle',
  'observability', 'upload_source_maps', 'minify', 'limits', 'placement',
]);
const metadataKeys = new Set([
  '$schema', 'configPath', 'userConfigPath', 'topLevelName', 'definedEnvironments',
  'legacy_env', 'jsx_factory', 'jsx_fragment', 'dev', 'python_modules',
]);
const assetKeys = new Set(['directory', 'binding', 'html_handling', 'not_found_handling', 'base_path', 'run_worker_first']);

export class CloudflareConfigError extends Error {
  constructor(code, message) { super(message); this.name = 'CloudflareConfigError'; this.code = code; }
}

function fail(code, message) { throw new CloudflareConfigError(code, message); }
function object(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
function validReleaseEnv(value) {
  try { return object(value) && validateProductionConfig(value).ok; } catch { return false; }
}
function meaningful(value) {
  if (value === undefined || value === null || value === false || value === '') return false;
  if (Array.isArray(value)) return value.length > 0;
  if (object(value)) return Object.values(value).some(meaningful);
  return true;
}
function clone(value) {
  try { return structuredClone(value); }
  catch { return fail('invalid_build_config', 'Built Worker settings must contain serializable configuration data.'); }
}
function account(value) {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !/^[0-9a-f]{32}$/i.test(value)) {
    fail('invalid_account_id', 'Cloudflare accountId must be a 32-character account identifier, never an API token.');
  }
  return value.toLowerCase();
}
function absoluteConfigPath(value) {
  if (typeof value !== 'string' || !value || value.includes('\0') || !isAbsolute(value)) {
    fail('invalid_config_path', 'Supply absolute built-config and output-config filesystem paths.');
  }
  return resolve(value);
}
function inputPath(directory, value) {
  if (typeof value !== 'string' || !value || value.includes('\0') || /^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
    fail('invalid_build_path', 'Built Worker and asset paths must be filesystem paths.');
  }
  return resolve(directory, value.replaceAll('\\', '/'));
}
function inside(parent, child) {
  const path = relative(parent, child);
  return path === '' || (!isAbsolute(path) && path !== '..' && !path.startsWith(`..${sep}`));
}
function configRelative(directory, destination) {
  return relative(directory, destination).split(sep).join('/') || '.';
}
function sameDomains(left, right) {
  return JSON.stringify(Object.entries(left).sort()) === JSON.stringify(Object.entries(right).sort());
}

/**
 * Pure preparation only: no files, credentials, Cloudflare APIs or DNS changes.
 * The caller must separately verify ownership, build freshness and dry-run output.
 */
export function createCloudflareProductionConfig({
  baseConfig, domains, env, baseConfigPath, outputConfigPath, accountId, includeWww = true,
} = {}) {
  if (!validReleaseEnv(env)) {
    fail('invalid_release_env', 'Production settings must pass the shared release configuration gate.');
  }
  if (typeof includeWww !== 'boolean') fail('invalid_alias_option', 'includeWww must be a boolean.');
  let selected;
  let configured;
  try {
    selected = parseMarketDomains(typeof domains === 'string' ? domains : JSON.stringify(domains));
    configured = parseMarketDomains(env.VITE_MARKET_DOMAINS);
  } catch {
    fail('invalid_domains', 'Use supported market ids and unique production hostnames.');
  }
  if (!Object.keys(selected).length || !sameDomains(selected, configured)
    || Object.values(selected).some(host => !isProductionHostname(host) || host.startsWith('www.'))) {
    fail('conflicting_domains', 'Selected production domains must match the validated release market mapping.');
  }
  if (!object(baseConfig) || baseConfig.name !== WORKER_NAME || baseConfig.no_bundle !== true) {
    fail('invalid_build_config', 'Use the generated unbundled Gas Minerali Worker configuration from the fresh build.');
  }
  if (typeof baseConfig.compatibility_date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(baseConfig.compatibility_date)
    || Number.isNaN(Date.parse(baseConfig.compatibility_date))
    || new Date(baseConfig.compatibility_date).toISOString().slice(0, 10) !== baseConfig.compatibility_date
    || !Array.isArray(baseConfig.compatibility_flags) || !baseConfig.compatibility_flags.includes('nodejs_compat')
    || baseConfig.compatibility_flags.some(flag => typeof flag !== 'string')) {
    fail('invalid_build_config', 'The built Worker must retain its valid compatibility date and Node compatibility flags.');
  }
  for (const [key, value] of Object.entries(baseConfig)) {
    if (copiedKeys.has(key) || metadataKeys.has(key)
      || ['name', 'main', 'assets', 'vars', 'account_id', 'workers_dev', 'preview_urls'].includes(key)) continue;
    if (meaningful(value)) {
      fail('unsafe_build_settings', 'Review inherited routes, build commands, environments or unsupported bindings before preparing production.');
    }
  }
  if (!object(baseConfig.assets) || Object.keys(baseConfig.assets).some(key => !assetKeys.has(key))) {
    fail('invalid_assets', 'The built Worker must define its supported static-assets configuration.');
  }
  if (meaningful(baseConfig.assets.base_path) && baseConfig.assets.base_path !== '/') {
    fail('invalid_assets', 'Production country domains must serve this application at the domain root.');
  }
  if (baseConfig.rules !== undefined) {
    const types = new Set(['ESModule', 'CommonJS', 'CompiledWasm', 'Text', 'Data', 'PythonModule', 'PythonRequirement']);
    if (!Array.isArray(baseConfig.rules) || baseConfig.rules.some(rule => !object(rule)
      || !types.has(rule.type) || !Array.isArray(rule.globs)
      || rule.globs.some(glob => typeof glob !== 'string' || glob.includes('\0') || /^[\\/]/.test(glob) || glob.replaceAll('\\', '/').split('/').includes('..')))) {
      fail('invalid_module_rules', 'Built module rules must stay within the generated module tree.');
    }
  }

  const sourceConfig = absoluteConfigPath(baseConfigPath);
  const outputConfig = absoluteConfigPath(outputConfigPath);
  if (sourceConfig === outputConfig) fail('conflicting_config_path', 'Prepare production separately from the generated build configuration.');
  const sourceDirectory = dirname(sourceConfig);
  const outputDirectory = dirname(outputConfig);
  const buildRoot = dirname(sourceDirectory);
  const main = inputPath(sourceDirectory, baseConfig.main);
  const assets = inputPath(sourceDirectory, baseConfig.assets.directory);
  if (!inside(sourceDirectory, main) || main === sourceDirectory || !/\.(?:m?js|cjs)$/.test(main)
    || !inside(buildRoot, assets) || inside(assets, sourceDirectory) || inside(sourceDirectory, assets)) {
    fail('invalid_build_path', 'Use built JavaScript inside the Worker module directory and a separate asset directory inside the build tree.');
  }

  const requestedAccount = account(accountId);
  const inheritedAccount = account(baseConfig.account_id);
  if (requestedAccount && inheritedAccount && requestedAccount !== inheritedAccount) {
    fail('conflicting_account_id', 'The requested Cloudflare account does not match the built configuration.');
  }
  const inheritedVars = baseConfig.vars ?? {};
  if (!object(inheritedVars) || Object.keys(inheritedVars).some(key => !runtimeKeys.has(key))
    || Object.values(inheritedVars).some(value => typeof value !== 'string')
    || (Object.keys(inheritedVars).length !== 0 && Object.keys(inheritedVars).length !== 2)
    || !validReleaseEnv({ ...env, ...inheritedVars })) {
    fail('unsafe_runtime_vars', 'Only validated public Supabase runtime aliases may be inherited from the build.');
  }
  const vars = Object.fromEntries(Object.entries(inheritedVars).map(([key, value]) => [key, value.trim()]));
  for (const key of runtimeKeys) {
    if (!env[key]?.trim()) continue;
    if (vars[key] && vars[key] !== env[key].trim()) {
      fail('conflicting_runtime_vars', 'Runtime aliases in the built config and validated release settings must agree.');
    }
    vars[key] = env[key].trim();
  }

  const routes = [];
  const hosts = new Set();
  for (const host of Object.values(selected)) {
    for (const pattern of includeWww ? [host, `www.${host}`] : [host]) {
      if (hosts.has(pattern)) fail('conflicting_routes', 'A canonical hostname and alias must belong to only one market.');
      hosts.add(pattern);
      routes.push({ pattern, custom_domain: true });
    }
  }
  const config = { name: WORKER_NAME, main: configRelative(outputDirectory, main) };
  for (const key of copiedKeys) if (baseConfig[key] !== undefined) config[key] = clone(baseConfig[key]);
  config.assets = { ...clone(baseConfig.assets), directory: configRelative(outputDirectory, assets) };
  config.vars = clone(vars);
  if (requestedAccount ?? inheritedAccount) config.account_id = requestedAccount ?? inheritedAccount;
  config.workers_dev = false;
  config.preview_urls = false;
  config.routes = routes;
  return config;
}
