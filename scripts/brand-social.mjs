// Renders the brand raster assets from vector sources:
//   static/img/social-card.png  — 1200×630 Open Graph card
//   static/img/article-borrow-checker.png — article Open Graph card
//   static/img/favicon.ico      — 16/32/48 px, from static/img/favicon.svg
// Text is converted to outlines with opentype.js (static @fontsource weights of
// the site fonts), so rendering doesn't depend on fonts installed on the machine.
// Run: npm run brand:social
import {readFileSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import opentype from 'opentype.js';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const font = (pkg, file) => {
  const buf = readFileSync(require.resolve(`${pkg}/files/${file}`));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
};
const grotesk = font('@fontsource/space-grotesk', 'space-grotesk-latin-600-normal.woff');
const geist = font('@fontsource/geist-sans', 'geist-sans-latin-400-normal.woff');

/** Text as an SVG path, with tracking in em (e.g. -0.02). Returns [d, advance]. */
function textPath(f, text, x, y, size, tracking = 0) {
  let cursor = x;
  const parts = [];
  const glyphs = f.stringToGlyphs(text);
  glyphs.forEach((g, i) => {
    parts.push(g.getPath(cursor, y, size).toPathData(2));
    const kern = i < glyphs.length - 1 ? f.getKerningValue(g, glyphs[i + 1]) : 0;
    cursor += ((g.advanceWidth + kern) / f.unitsPerEm) * size + tracking * size;
  });
  return [parts.join(''), cursor - x];
}

const C = {bg: '#121419', ink: '#ece9e3', gold: '#ecc25c', line: '#262a31'};
const W = 1200;
const H = 630;
const X = 104;

const [word] = textPath(grotesk, 'Conjure', X + 92, 300, 112, -0.02);
const [line1] = textPath(geist, 'Game infrastructure for small studios', X, 420, 50);
const [mainWord] = textPath(grotesk, 'Conjure', X + 50, 157, 44, -0.02);
const [mainLine1, mainLine1W] = textPath(grotesk, 'One set of game rules.', X, 300, 82, -0.02);
const [mainLine2] = textPath(grotesk, 'Client and server.', X, 390, 82, -0.02);
const [mainTag] = textPath(geist, 'Game infrastructure for small and mid-size studios', X, 578, 32);
if (mainLine1W > W - 2 * X) throw new Error(`headline too wide: ${mainLine1W}`);
const [articleKicker] = textPath(geist, 'CONJURE / ENGINEERING', X, 150, 26, 0.08);
const [articleLine1] = textPath(grotesk, 'A Borrow Checker', X, 300, 82, -0.02);
const [articleLine2] = textPath(grotesk, 'for Game Economies', X, 390, 82, -0.02);

const diamond = (cx, cy, s, fill) =>
  `<rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" rx="${s * 0.18}" transform="rotate(45 ${cx} ${cy})" fill="${fill}"/>`;

const card = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="g" cx="0.78" cy="0.1" r="0.75">
      <stop offset="0" stop-color="${C.gold}" stop-opacity="0.16"/>
      <stop offset="1" stop-color="${C.gold}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="46" height="46" patternUnits="userSpaceOnUse">
      <path d="M46 0H0V46" fill="none" stroke="#ffffff" stroke-opacity="0.025"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  ${diamond(X + 34, 262, 46, C.gold)}
  <path d="${word}" fill="${C.ink}"/>
  <path d="${line1}" fill="${C.ink}" fill-opacity="0.9"/>
  <rect x="${X}" y="${H - 104}" width="${W - 2 * X}" height="1" fill="${C.line}"/>
</svg>`;

const mainCard = card
  .replace(`  ${diamond(X + 34, 262, 46, C.gold)}`, `  ${diamond(X + 17, 141, 30, C.gold)}`)
  .replace(`<path d="${word}" fill="${C.ink}"/>`, `<path d="${mainWord}" fill="${C.ink}"/><path d="${mainLine1}" fill="${C.ink}"/>`)
  .replace(`<path d="${line1}" fill="${C.ink}" fill-opacity="0.9"/>`, `<path d="${mainLine2}" fill="${C.gold}"/><path d="${mainTag}" fill="${C.ink}" fill-opacity="0.8"/>`);
await sharp(Buffer.from(mainCard)).png({compressionLevel: 9}).toFile('static/img/social-card.png');
const articleCard = card
  .replace(`  ${diamond(X + 34, 262, 46, C.gold)}`, `  ${diamond(W - X, 141, 34, C.gold)}`)
  .replace(`<path d="${word}" fill="${C.ink}"/>`, `<path d="${articleKicker}" fill="${C.gold}"/><path d="${articleLine1}" fill="${C.ink}"/>`)
  .replace(`<path d="${line1}" fill="${C.ink}" fill-opacity="0.9"/>`, `<path d="${articleLine2}" fill="${C.gold}"/>`);
await sharp(Buffer.from(articleCard)).png({compressionLevel: 9}).toFile('static/img/article-borrow-checker.png');


// favicon.ico with PNG-encoded entries (supported by every current browser).
const svg = readFileSync('static/img/favicon.svg');
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => sharp(svg, {density: 384}).resize(s, s).png().toBuffer()));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(s, e);
  header.writeUInt8(s, e + 1);
  header.writeUInt16LE(1, e + 4);
  header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(pngs[i].length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += pngs[i].length;
});
writeFileSync('static/img/favicon.ico', Buffer.concat([header, ...pngs]));
console.log('wrote Conjure and article social cards, and favicon.ico');
