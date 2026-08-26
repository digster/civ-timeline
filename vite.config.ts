/// <reference types="vitest" />
import { defineConfig } from 'vitest/config';

// `base` must match the GitHub Pages repo path, otherwise the built bundle
// requests /assets/* from the domain root and every asset 404s on Pages.
// Override with BASE_PATH=/ for local `vite preview` or a custom domain.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/civ-timeline/',
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsInlineLimit: 4096,
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
