import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

// The production output is a Cloudflare Worker, rather than a static Vite SPA.
const configPath = resolve('.wrangler/config');
await mkdir(configPath, { recursive: true });
const worker = spawn(process.execPath, [
  resolve('node_modules/wrangler/bin/wrangler.js'), 'dev',
  '--config', 'dist/server/wrangler.json', '--local',
  '--ip', '0.0.0.0', '--port', process.env.PORT || '3000',
], {
  stdio: 'inherit',
  env: {
    ...process.env,
    XDG_CONFIG_HOME: process.env.XDG_CONFIG_HOME || configPath,
    WRANGLER_LOG_PATH: process.env.WRANGLER_LOG_PATH || resolve('.wrangler/logs'),
    WRANGLER_SEND_METRICS: 'false',
  },
});
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => worker.kill(signal));
worker.on('error', error => { console.error(error.message); process.exitCode = 1; });
worker.on('exit', code => { process.exitCode = code ?? 1; });
