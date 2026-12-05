import { readdirSync, renameSync, rmdirSync } from 'node:fs';
import path from 'node:path';

// Cloudflare Pages answers `/docs/api` with a redirect to `/docs/api/` when the page is
// `docs/api/index.html`, and with the page itself when it is `docs/api.html`. The links
// of the site have no trailing slash, so every prerendered page but the root one moves
// from `<path>/index.html` to `<path>.html`.
const root = path.join(
  path.dirname(path.dirname(new URL(import.meta.url).pathname)),
  'dist/client',
);

function flattenPages(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue;
    }
    const child = path.join(dir, entry.name);
    flattenPages(child);
    const names = readdirSync(child);
    if (!names.includes('index.html')) {
      continue;
    }
    renameSync(path.join(child, 'index.html'), `${child}.html`);
    // The folder of a page with no subpages is now empty.
    if (names.length === 1) {
      rmdirSync(child);
    }
  }
}

flattenPages(root);
