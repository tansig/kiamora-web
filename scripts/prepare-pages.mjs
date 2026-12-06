// Finalises the static build output for GitHub Pages:
// - copies CNAME (custom apex domain) and .nojekyll into the published root,
// - writes 404.html (copy of the prerendered not-found page or index fallback)
//   so deep links that miss a prerendered file still boot the SPA router.
import { copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const browserDir = resolve(root, 'dist/kiamora-web/browser');

if (!existsSync(browserDir)) {
  console.error(`[pages] build output missing: ${browserDir}`);
  process.exit(1);
}

copyFileSync(resolve(root, 'CNAME'), resolve(browserDir, 'CNAME'));
writeFileSync(resolve(browserDir, '.nojekyll'), '');

const notFoundIndex = resolve(browserDir, '404/index.html');
const appIndex = resolve(browserDir, 'index.html');
const notFoundTarget = resolve(browserDir, '404.html');

if (existsSync(notFoundIndex)) {
  copyFileSync(notFoundIndex, notFoundTarget);
} else {
  copyFileSync(appIndex, notFoundTarget);
}

console.log('[pages] CNAME, .nojekyll and 404.html written to dist/kiamora-web/browser');
