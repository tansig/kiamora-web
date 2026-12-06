// Generates optimised WebP assets for the public release from the approved
// source imagery. Run once (npm run images:optimize) and commit the output;
// the site never loads the multi-MB originals.
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';

const root = resolve(import.meta.dirname, '..');

const JOBS = [
  // Catalogue / editorial imagery — 4:5 portrait cards at 2x.
  { src: 'mockups/assets/signature-floral-ring.png', out: 'public/assets/designs/floral-halo-ring.webp', width: 960, height: 1200 },
  { src: 'assets/kiamora-bracelet-hero.png', out: 'public/assets/designs/tennis-bracelet.webp', width: 960, height: 1200 },
  { src: 'mockups/assets/hero-celebrates-you.png', out: 'public/assets/designs/celebration-portrait.webp', width: 960, height: 1200 },
  { src: 'mockups/assets/hero-promise-moment.png', out: 'public/assets/designs/promise-hands.webp', width: 960, height: 1200 },
  { src: 'mockups/assets/signature-collection.png', out: 'public/assets/designs/signature-collection.webp', width: 960, height: 1200 },
  // Hero slides — wide 16:10 crops.
  { src: 'mockups/assets/hero-celebrates-you.png', out: 'public/assets/heroes/celebration-wide.webp', width: 1920, height: 1200 },
  { src: 'mockups/assets/hero-promise-moment.png', out: 'public/assets/heroes/promise-wide.webp', width: 1920, height: 1200 },
  { src: 'assets/kiamora-bracelet-hero.png', out: 'public/assets/heroes/bracelet-wide.webp', width: 1920, height: 1200 },
  // Open Graph share image — 1200x630.
  { src: 'assets/kiamora-bracelet-hero.png', out: 'public/assets/og-image.webp', width: 1200, height: 630 },
];

for (const job of JOBS) {
  const src = resolve(root, job.src);
  const out = resolve(root, job.out);
  mkdirSync(dirname(out), { recursive: true });

  const info = await sharp(src)
    .resize(job.width, job.height, { fit: 'cover', position: 'attention' })
    .webp({ quality: 82 })
    .toFile(out);

  console.log(`[image] ${job.out} ${info.width}x${info.height} ${Math.round(info.size / 1024)}KB`);
}

// Brand kit vector assets are tiny — copy from the tracked source copies.
import { copyFileSync } from 'node:fs';
copyFileSync(resolve(root, 'assets/brand/logo.svg'), resolve(root, 'public/logo.svg'));
copyFileSync(resolve(root, 'assets/brand/logo-on-dark.svg'), resolve(root, 'public/logo-on-dark.svg'));
copyFileSync(resolve(root, 'assets/brand/favicon.svg'), resolve(root, 'public/favicon.svg'));
copyFileSync(resolve(root, 'assets/brand/favicon.ico'), resolve(root, 'public/favicon.ico'));
console.log('[image] copied brand kit logos + favicons');
