import { fileURLToPath } from 'node:url';
import brumate from 'brumate/vite';
import silmaril from 'silmaril/unplugin';
import { defineConfig } from 'vite';
import markdown, { SITE_PAGES } from './plugins/markdown.ts';
import highlight from './plugins/highlight.ts';
import llms from './plugins/llms.ts';
import runtimeSize from './plugins/runtime-size.ts';
import search from './plugins/search.ts';

// Link previews need absolute URLs. `SITE_URL` overrides the production
// domain, for a preview or another host.
const siteUrl = (
  process.env.SITE_URL ?? 'https://silmaril-docs.pages.dev'
).replace(/\/$/, '');

export default defineConfig({
  // `BASE` is the path the site is served from, such as `/silmaril/`.
  base: process.env.BASE ?? '/',
  define: {
    'import.meta.env.SITE_URL': JSON.stringify(siteUrl),
  },
  plugins: [
    markdown(),
    highlight(),
    runtimeSize(),
    // The demo of the landing page is real silmaril code, compiled by the plugin.
    silmaril.vite({ filter: { include: /\/src\/hero\/[\w-]+\.js$/ } }),
    search(
      [fileURLToPath(new URL('docs', import.meta.url))],
      new Set([...SITE_PAGES].map((page) => page || 'index')),
    ),
    llms(siteUrl),
    // Every page is written as a static file.
    brumate({
      navigate: { transition: true },
      prerender: { paths: ['/'] },
    }),
  ],
  // The compiler parses with oxc on WebAssembly, which loads its files itself.
  optimizeDeps: {
    exclude: ['oxc-parser', '@oxc-parser/binding-wasm32-wasip1'],
  },
  build: {
    // Top-level await, which the WebAssembly binding of oxc-parser uses.
    target: 'es2023',
    // The prerender script reads the manifest to find the built client entry.
    manifest: true,
    rolldownOptions: {
      input: 'src/client.ts',
    },
  },
});
