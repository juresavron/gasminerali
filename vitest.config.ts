import { defineConfig } from 'vitest/config';
import tsConfigPaths from 'vite-tsconfig-paths';
export default defineConfig({ plugins: [tsConfigPaths()], test: { environment: 'node', exclude: ['node_modules/**', 'dist/**'] } });
