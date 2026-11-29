// Install missing browser libraries inside this build's disposable workspace.
// Never requests root access or modifies the build image's system directories.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdir, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const directory = path.resolve('.wrangler/browser-libs');
const archives = path.join(directory, 'archives');
const root = path.join(directory, 'root');
await mkdir(archives, { recursive: true });
await mkdir(root, { recursive: true });
const environment = { ...process.env, LD_LIBRARY_PATH: [
  path.join(root, 'usr/lib/x86_64-linux-gnu'), path.join(root, 'lib/x86_64-linux-gnu'),
  path.join(root, 'usr/lib'), process.env.LD_LIBRARY_PATH,
].filter(Boolean).join(':') };

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { env: environment, encoding: 'utf8', ...options });
  if (result.error || result.status !== 0) throw new Error(`${command} failed: ${result.error?.message || result.stderr || result.stdout}`);
  return result.stdout;
}

run('npx', ['playwright', 'install', 'chromium'], { stdio: 'inherit' });
if (process.platform === 'linux') {
  const packageRoot = path.dirname(require.resolve('playwright-core/package.json'));
  const { deps } = require(path.join(packageRoot, 'lib/server/registry/nativeDeps.js'));
  const { hostPlatform } = require(path.join(packageRoot, 'lib/server/utils/hostPlatform.js'));
  const mapping = deps[hostPlatform]?.lib2package;
  if (!mapping) throw new Error(`No Playwright dependency mapping for ${hostPlatform}.`);
  const downloaded = new Set();
  for (let attempt = 0; attempt < 8; attempt++) {
    const output = run('ldd', [chromium.executablePath()]);
    const missing = [...output.matchAll(/^\s*(\S+)\s+=>\s+not found/gm)].map(match => match[1]);
    if (!missing.length) break;
    const packages = [...new Set(missing.map(library => {
      const name = mapping[library];
      if (!name) throw new Error(`No official package mapping for ${library}.`);
      return name;
    }))];
    if (packages.every(name => downloaded.has(name))) throw new Error(`Unresolved browser libraries: ${missing.join(', ')}`);
    console.log(`Installing workspace browser packages: ${packages.join(', ')}`);
    // apt-get download reads the image's configured package indexes and writes
    // archives here; dpkg-deb extracts only into our private directory.
    run('apt-get', ['download', ...packages], { cwd: archives });
    for (const archive of await readdir(archives)) if (archive.endsWith('.deb')) run('dpkg-deb', ['-x', path.join(archives, archive), root]);
    packages.forEach(name => downloaded.add(name));
    if (attempt === 7) throw new Error('Browser dependency resolution exceeded eight passes.');
  }
}
const result = spawnSync(process.execPath, ['scripts/test-production.mjs'], {
  env: { ...environment, CHROMIUM_PATH: chromium.executablePath(), MOBILE_TEST_ENGINES: 'chromium', AUDIT_SCREENSHOTS: '1' },
  stdio: 'inherit',
});
if (result.error || result.status !== 0) process.exit(result.status || 1);
// Only synthetic fixture screenshots are emitted. No hosted customer data.
for (const name of await readdir('test-results/audit-visual')) {
  if (!/^[a-z-]+\.jpg$/.test(name)) continue;
  const encoded = (await readFile(path.join('test-results/audit-visual', name))).toString('base64');
  for (let offset = 0; offset < encoded.length; offset += 1800) console.log(`AUDIT_IMAGE ${name} ${offset} ${encoded.slice(offset, offset + 1800)}`);
  console.log(`AUDIT_IMAGE_END ${name} ${encoded.length}`);
}
