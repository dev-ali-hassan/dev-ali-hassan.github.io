import sharp from 'sharp';
// Encoding only: this is the user's supplied extended image, not a new render.
await sharp('public/assets/sanctuary-extended-source.png').webp({quality:92}).toFile('public/assets/sanctuary-extended.webp');
