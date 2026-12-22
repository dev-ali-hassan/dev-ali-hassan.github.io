import sharp from 'sharp';
import { mkdir, copyFile, readdir } from 'node:fs/promises';

await mkdir('public/assets', { recursive: true });
// A silhouette matte preserves the photographed glass and label, including bright
// internal reflections. No brightness key or blend mode is applied to the bottle.
const silhouette = `M475 118 Q559 107 645 118 L715 151 L719 176 L706 247 L687 263 L648 279 L642 287 L653 294 L653 310 L646 317 L646 382 Q731 385 751 407 L756 424 L756 1227 Q756 1257 732 1265 Q563 1285 389 1265 Q364 1257 365 1233 L365 429 Q365 409 387 400 L470 383 L470 319 L464 310 L464 296 L478 283 L426 269 L405 248 L399 178 L410 155 Z`;
const mask = Buffer.from(`<svg width="1122" height="1402" xmlns="http://www.w3.org/2000/svg"><path d="${silhouette}" fill="white"/></svg>`);
const cutout=await sharp('Éloire Bloom Perfume Bottle.png').ensureAlpha().composite([{input:mask,blend:'dest-in'}]).png().toBuffer();
await sharp(cutout).extract({left:350,top:98,width:422,height:1200}).webp({quality:94}).toFile('public/assets/bloom-photo.webp');
// The original photographic garden supplies the rose image. Keep the crop honest;
// it is a rose garden detail rather than pretending a missing iris photo exists.
await sharp('download.png').extract({left:0,top:280,width:470,height:350}).webp({quality:92}).toFile('public/assets/rose-garden.webp');
// An isolated real petal from the existing atlas gives the floral stage a light
// foreground photographic accent, while excluding all captions.
const petalMask=Buffer.from('<svg width="125" height="155" xmlns="http://www.w3.org/2000/svg"><ellipse cx="63" cy="75" rx="61" ry="72" fill="white"/></svg>');
await sharp('Luxury Fragrance Orb Asset Atlas.png').extract({left:1264,top:594,width:125,height:155}).composite([{input:petalMask,blend:'dest-in'}]).webp({quality:90}).toFile('public/assets/rose-petal.webp');
const video=(await readdir('.')).find(n=>n.endsWith('.mp4'));
if(video)await copyFile(video,'public/assets/bloom-flow.mp4');
console.log('Prepared photographed bottle, approved garden crop, existing petal, and supplied Flow video.');
for(const state of ['closed','open'])await sharp(`qa/flow-${state}.png`).webp({quality:92}).toFile(`public/assets/flow-${state}.webp`);
const capMask=Buffer.from('<svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg"><path d="M883 126 Q963 119 1044 126 L1086 160 L1082 194 L1062 236 L1014 251 L915 251 L863 235 L845 193 L842 161Z" fill="white"/></svg>');
const cap=await sharp('qa/flow-closed.png').ensureAlpha().composite([{input:capMask,blend:'dest-in'}]).png().toBuffer();
await sharp(cap).extract({left:830,top:115,width:270,height:150}).webp({quality:94}).toFile('public/assets/flow-cap.webp');
