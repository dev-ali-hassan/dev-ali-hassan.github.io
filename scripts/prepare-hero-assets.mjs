import sharp from 'sharp';
import { copyFile, mkdir } from 'node:fs/promises';

// Derivative crops of the user's approved hero, not generated artwork. Keep the
// source locally for reproducibility; no baked-in text/product/UI enters a crop.
await mkdir('qa/hero', { recursive: true });
const source = 'qa/hero/approved-reference.png';
if (process.argv[2]) await copyFile(process.argv[2], source);
const crops = {
  'hero-silk.webp': { left: 0, top: 110, width: 182, height: 623 },
  'hero-plaster.webp': { left: 210, top: 118, width: 780, height: 105 },
  'hero-marble-wall.webp': { left: 1440, top: 565, width: 230, height: 120 },
  'hero-marble-floor.webp': { left: 210, top: 744, width: 600, height: 92 },
};
for (const [name, crop] of Object.entries(crops)) {
  await sharp(source).extract(crop).webp({ quality: 94 }).toFile(`public/assets/${name}`);
}
console.log('Prepared four text-free material crops from the approved hero reference.');
