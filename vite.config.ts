import { defineConfig, loadEnv } from 'vite';
import tsConfigPaths from 'vite-tsconfig-paths';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { parsePublicSupabaseConfig } from './src/integrations/supabase/config.ts';

// Adapted from Onlyworld: one SSR application/Worker serves every market.
export default defineConfig(({ command, mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  if ((env.VITE_SUPABASE_URL || env.VITE_SUPABASE_PUBLISHABLE_KEY)
    && !parsePublicSupabaseConfig(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY)) {
    throw new Error('Public Supabase configuration is invalid. Supply a complete URL and publishable/anon key pair; server secrets must never enter the browser build.');
  }
  return {
  plugins: [
    tsConfigPaths({ projects: ['./tsconfig.json'] }),
    tailwindcss(),
    ...(command === 'build' ? [cloudflare({ viteEnvironment: { name: 'ssr' } })] : []),
    tanstackStart({
      server: { entry: 'server', build: { inlineCss: true } },
      importProtection: { behavior: 'error', client: { files: ['**/server/**'] } },
    }),
    react(),
  ],
  build: { cssCodeSplit: false },
  optimizeDeps: { include: ['@supabase/supabase-js', '@tanstack/react-query', 'lucide-react'] },
  resolve: { dedupe: ['react', 'react-dom', '@tanstack/react-router', '@tanstack/react-start'] },
  };
});
