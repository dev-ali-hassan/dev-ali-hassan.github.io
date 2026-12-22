import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
await mkdir('public/assets', { recursive: true });
const bg = await sharp('download.png').metadata();
const atlas = await sharp('Luxury Fragrance Orb Asset Atlas.png').metadata();
console.log('Source assets', { background: [bg.width, bg.height], atlas: [atlas.width, atlas.height], atlasAlpha: atlas.hasAlpha });
await sharp('download.png').webp({ quality: 88 }).toFile('public/assets/sanctuary.webp');
// Isolate the first clean orb, feathering away the atlas captions and edge artifacts.
const sx = atlas.width / 1984, sy = atlas.height / 793;
const left = Math.round(24*sx), top = Math.round(69*sy), size = Math.round(210*sx);
const mask = Buffer.from(`<svg width="${size}" height="${size}"><defs><radialGradient id="a"><stop offset="76%" stop-color="white"/><stop offset="99%" stop-color="black"/></radialGradient></defs><circle cx="${size/2}" cy="${size/2}" r="${size/2}" fill="url(#a)"/></svg>`);
await sharp('Luxury Fragrance Orb Asset Atlas.png').extract({left,top,width:size,height:size}).composite([{input:mask,blend:'dest-in'}]).resize(256,256).webp({quality:90}).toFile('public/assets/fragrance-orb.webp');
console.log('Prepared sanctuary.webp and fragrance-orb.webp');
