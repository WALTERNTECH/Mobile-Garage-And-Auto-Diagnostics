// Builds Google Ads (Performance Max) image assets from the garage's own photos:
// landscape 1.91:1 (1200x628), square 1:1 (1200x1200), portrait 4:5 (960x1200), plus a square
// logo (1200x1200) and a landscape logo (1200x300). Output: argv[2] (default ../Bycrypt/mobile-garage-ads).
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (k) => path.join(root, '.local/maps-photos', `${k}.jpg`);
const out = path.resolve(process.argv[2] || path.join(root, '../Bycrypt/mobile-garage-ads'));
fs.mkdirSync(out, { recursive: true });

const shapes = { landscape: [1200, 628], square: [1200, 1200], portrait: [960, 1200] };
const plan = [
  ['p2', ['landscape', 'square', 'portrait']], // mechanic on the BMW engine
  ['p3', ['landscape', 'square', 'portrait']], // engine close-up
  ['p5', ['landscape', 'square']],             // workshop with car
  ['p7', ['square', 'portrait']],              // night call-out
  ['p1', ['landscape']],                       // workshop tools
];
for (const [key, kinds] of plan) {
  for (const kind of kinds) {
    const [w, h] = shapes[kind];
    const file = path.join(out, `${kind}-${key}.jpg`);
    let img = sharp(src(key)).rotate().resize(w, h, { fit: 'cover', position: sharp.strategy.attention });
    if (key === 'p7') img = img.modulate({ brightness: 1.35 }).gamma(1.15); // night photo is very dark
    await img.jpeg({ quality: 86, mozjpeg: true }).toFile(file);
    console.log(path.basename(file));
  }
}

// Logos from the site mark: ink rounded square with the orange diagnostic pulse.
const mark = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#0E1013"/><path d="M7 22h6l3-8 5 14 3-9 2 3h7" fill="none" stroke="#FF5A1F" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
await sharp(Buffer.from(mark(1200))).png().toFile(path.join(out, 'logo-square.png'));
const wide = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="300" viewBox="0 0 1200 300">
  <rect width="1200" height="300" fill="#ffffff"/>
  <g transform="translate(40,40) scale(5.5)"><rect width="40" height="40" rx="11" fill="#0E1013"/><path d="M7 22h6l3-8 5 14 3-9 2 3h7" fill="none" stroke="#FF5A1F" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>
  <text x="300" y="150" font-family="Segoe UI, Arial, sans-serif" font-size="92" font-weight="700" fill="#0E1013" letter-spacing="-2">Mobile Garage</text>
  <text x="304" y="222" font-family="Segoe UI, Arial, sans-serif" font-size="50" fill="#5E636B">&amp; Auto Diagnostics</text>
</svg>`;
await sharp(Buffer.from(wide)).png().toFile(path.join(out, 'logo-landscape.png'));
console.log('logo-square.png', 'logo-landscape.png', '->', out);
