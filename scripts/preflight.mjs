import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

if (Number(process.versions.node.split('.')[0]) !== 24) {
  console.error('Production preflight requires Node.js 24. Activate the version in .nvmrc.');
  process.exitCode = 1;
} else {
  try {
    const [{ loadEnv }, { validateProductionConfig }] = await Promise.all([
      import('vite'), import('./release-config.mjs'),
    ]);
    const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
    // Match Vite production-file precedence and read only the public build
    // settings plus the two optional public server aliases used by this app.
    const env = loadEnv('production', root, ['VITE_', 'SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY']);
    const result = validateProductionConfig(env);
    if (!result.ok) {
      console.error('Production preflight failed:');
      for (const issue of result.issues) console.error(`- ${issue.variable}: ${issue.message}`);
      console.error('No configuration values were printed. Review .env.example and docs/RELEASE.md.');
      process.exitCode = 1;
    } else {
      console.log(`Static production configuration checks passed for ${result.configuredMarkets} market(s).`);
      console.log('This does not verify domain ownership, DNS/TLS, hosted migrations/Auth, provider agreements, or real inquiry receipt. Complete docs/RELEASE.md before launch.');
    }
  } catch {
    console.error('Production preflight could not load its production configuration. Check Node 24, installed dependencies and production env-file syntax. No configuration values were printed.');
    process.exitCode = 1;
  }
}
