import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
// @ts-expect-error The standalone Node API uses native ESM.
import { createApi } from './server/api.mjs';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env, development: true };
  return {
  plugins: [react(), {
    name: 'daymark-api',
    configureServer(server) {
      server.middlewares.use(createApi(env));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createApi(env));
    },
  }],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    port: 5173,
    host: '127.0.0.1',
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/data/**', '**/*.sqlite*', '**/recovery-mail.jsonl',
        ...(env.DAYMARK_DB ? [path.resolve(env.DAYMARK_DB).replace(/\\/g, '/') + '*'] : []),
        ...(env.DAYMARK_DEV_OUTBOX ? [path.resolve(env.DAYMARK_DEV_OUTBOX).replace(/\\/g, '/')] : [])],
    },
  },
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/recharts/')) return 'charts';
          if (id.includes('/node_modules/lucide-react/')) return 'icons';
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
        },
      },
    },
  },
  };
});
