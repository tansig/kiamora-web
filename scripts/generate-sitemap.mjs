// Builds sitemap.xml from the prerendered route folders, so the sitemap always
// matches what GitHub Pages actually serves.
import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const browserDir = resolve(root, 'dist/kiamora-web/browser');
const SITE = 'https://kiamora.in';

if (!existsSync(browserDir)) {
  console.error(`[sitemap] build output missing: ${browserDir}`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const urls = ['/'];

for (const entry of readdirSync(browserDir)) {
  const full = join(browserDir, entry);
  if (statSync(full).isDirectory() && entry !== 'assets') {
    if (existsSync(join(full, 'index.html'))) {
      urls.push(`/${entry}`);
    }
    // designs/<slug> prerendered pages
    for (const nested of readdirSync(full)) {
      const nestedFull = join(full, nested);
      if (statSync(nestedFull).isDirectory() && existsSync(join(nestedFull, 'index.html'))) {
        urls.push(`/${entry}/${nested}`);
      }
    }
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .sort()
  .map(
    (path) =>
      `  <url><loc>${SITE}${path === '/' ? '/' : path.replace(/\/$/, '')}</loc><lastmod>${today}</lastmod></url>`,
  )
  .join('\n')}
</urlset>
`;

writeFileSync(resolve(browserDir, 'sitemap.xml'), xml);
console.log(`[sitemap] wrote ${urls.length} URLs`);
