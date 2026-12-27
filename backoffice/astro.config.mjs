import { defineConfig, sessionDrivers } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  output: 'server',
  // Not `dist`: the old Pages project still builds `main` expecting `dist`, so
  // its build fails and it keeps serving what it has instead of publishing the
  // Worker bundle as static files.
  outDir: './build',
  adapter: cloudflare({ imageService: 'passthrough' }),
  // Sessions live in D1 (lib/auth.ts): without this the adapter provisions KV.
  session: { driver: sessionDrivers.null() },
  compressHTML: true,
  vite: {
    // Keep every script external so the CSP needs no 'unsafe-inline'.
    build: { assetsInlineLimit: 0 },
  },
});
