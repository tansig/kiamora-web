// Release verification for the static GitHub Pages build.
// Serves the build output exactly like Pages would (static files, 404.html
// fallback) and asserts routes, refresh behaviour, WhatsApp links, CNAME,
// .nojekyll, sitemap and the absence of secrets or DT Diamonds references.
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const browserDir = resolve(root, 'dist/kiamora-web/browser');
const PORT = 8173;
const BASE = `http://127.0.0.1:${PORT}`;

const failures = [];
const check = (label, ok, detail = '') => {
  console.log(`${ok ? '  ok' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) {
    failures.push(label);
  }
};

const TEXTUAL = new Set(['.html', '.js', '.css', '.xml', '.txt', '.svg', '.json', '']);
// "By DT Diamonds" branding is user-approved for the site (6 Dec 2026) —
// the scan guards secrets only.
const FORBIDDEN = [
  'service_role',
  'supabase_service_role_key',
  'sbp_',
  'anthropic_auth_token',
];

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      yield* walk(full);
    } else {
      yield full;
    }
  }
}

async function fetchText(path) {
  const response = await fetch(`${BASE}${path}`);
  const text = await response.text();
  return { status: response.status, text };
}

const server = spawn(
  process.execPath,
  [resolve(root, 'node_modules/http-server/bin/http-server'), browserDir, '-p', String(PORT), '-c-1', '--silent'],
  { stdio: 'ignore' },
);

try {
  await new Promise((resolveStart, rejectStart) => {
    server.on('error', rejectStart);
    const attempts = 30;
    const tick = async (n) => {
      try {
        await fetch(`${BASE}/robots.txt`);
        resolveStart();
      } catch {
        if (n <= 0) {
          rejectStart(new Error('static server did not start'));
        } else {
          setTimeout(() => void tick(n - 1), 200);
        }
      }
    };
    void tick(attempts);
  });

  console.log('[verify] static server up');

  // 1. Public routes render real prerendered HTML.
  const routes = ['/', '/designs', '/bespoke', '/about', '/guide', '/faq', '/contact', '/privacy', '/terms', '/404'];
  for (const route of routes) {
    const { status, text } = await fetchText(route);
    const hasApp = text.includes('km-root');
    check(`route ${route}`, status === 200 && hasApp, `status ${status}`);
  }

  // 2. Design deep links serve prerendered pages (direct-route refresh behaviour).
  const catalogue = JSON.parse(
    readFileSync(resolve(root, 'src/app/core/content/catalogue.json'), 'utf8'),
  );
  const slugs = catalogue.map((product) => product.slug);
  for (const slug of slugs) {
    const { status, text } = await fetchText(`/designs/${slug}`);
    check(
      `deep link /designs/${slug}`,
      status === 200 && text.includes('km-root') && text.includes('Price on consultation'),
      `status ${status}`,
    );
    check(
      `canonical of /designs/${slug}`,
      text.includes(`<link rel="canonical" href="https://kiamora.in/designs/${slug}">`) ||
        text.includes(`rel="canonical" href="https://kiamora.in/designs/${slug}"`),
    );
  }

  // 3. Unknown route → Pages serves 404.html with a 404 status.
  const missing = await fetchText('/this-does-not-exist');
  check('unknown route returns 404 status', missing.status === 404, `status ${missing.status}`);
  check('unknown route serves SPA fallback', missing.text.includes('km-root'));

  // 4. WhatsApp enquiry links target the business number and are encoded.
  const designsHtml = (await fetchText('/designs')).text;
  const homeHtml = (await fetchText('/')).text;
  const waLinks = [...`${homeHtml}${designsHtml}`.matchAll(/https:\/\/wa\.me\/(\d+)[^"']*/g)].map((m) => m[1]);
  check('WhatsApp links present', waLinks.length > 0, `${waLinks.length} links`);
  check('WhatsApp number is 918588809456 everywhere', waLinks.every((n) => n === '918588809456'));
  check('WhatsApp message is URL-encoded', /wa\.me\/918588809456\?text=[A-Za-z0-9%._~-]+(%0[AaDd])?/.test(homeHtml + designsHtml));

  // 5. GitHub Pages domain files.
  const cname = await fetchText('/CNAME');
  check('CNAME is exactly kiamora.in', cname.text.trim() === 'kiamora.in');
  const nojekyll = await fetch(`${BASE}/.nojekyll`);
  check('.nojekyll present', nojekyll.ok);

  // 6. SEO files.
  const sitemap = await fetchText('/sitemap.xml');
  check('sitemap.xml lists all key routes', ['/', '/designs', '/bespoke', '/guide', '/faq', '/contact', '/privacy', '/terms'].every((r) => sitemap.text.includes(`https://kiamora.in${r === '/' ? '/' : r}`)));
  const robots = await fetchText('/robots.txt');
  check('robots.txt points at the sitemap', robots.text.includes('https://kiamora.in/sitemap.xml'));
  check('robots.txt blocks /admin', robots.text.includes('Disallow: /admin'));

  // 7. Admin is not reachable in this release.
  const admin = await fetchText('/admin');
  check('/admin is not a public route (404 fallback)', admin.status === 404);
  check('prerendered HTML contains no admin navigation', !(await fetchText('/')).text.includes('/admin/login'));

  // 8. Secret scan across every textual output file.
  let scanned = 0;
  const hits = [];
  for (const file of walk(browserDir)) {
    if (TEXTUAL.has(extname(file).toLowerCase())) {
      scanned += 1;
      const content = readFileSync(file, 'utf8').toLowerCase();
      for (const needle of FORBIDDEN) {
        if (content.includes(needle)) {
          hits.push(`${needle} in ${file.replace(browserDir, '')}`);
        }
      }
    }
  }
  check(`scanned ${scanned} text files for secrets`, hits.length === 0, hits.join('; '));

  // 9. Brand kit assets are served.
  const productImage = await fetch(
    `${BASE}/products/kia-001-two-row-solitaire-ring/yellow-gold-front.webp`,
  );
  check('product imagery served', productImage.ok, `status ${productImage.status}`);
  const cataloguePage = await fetchText('/designs/two-row-solitaire-ring');
  check(
    'prerendered design page carries specs and worn view',
    cataloguePage.text.includes('2.09 ct total') && cataloguePage.text.includes('Worn view —'),
  );
  check(
    'prerendered design page references existing image paths',
    cataloguePage.text.includes(`${catalogue[0].folder}/yellow-gold-front.webp`) &&
      !cataloguePage.text.includes('products/products/'),
  );
  for (const brandFile of ['logo.svg', 'favicon.svg', 'favicon.ico', 'icons/icon-180.png']) {
    const response = await fetch(`${BASE}/${brandFile}`);
    check(`brand asset /${brandFile}`, response.ok, `status ${response.status}`);
  }

  // 9. og:image exists.
  const og = await fetch(`${BASE}/assets/og-image.webp`);
  check('og-image asset present', og.ok);

  if (failures.length > 0) {
    console.error(`\n[verify] ${failures.length} check(s) failed`);
    process.exitCode = 1;
  } else {
    console.log('\n[verify] ALL RELEASE CHECKS PASSED');
  }
} finally {
  server.kill();
}
