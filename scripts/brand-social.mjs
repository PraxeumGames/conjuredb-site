// Renders the brand raster assets from vector sources:
//   static/img/social-card.png            — 1200×630 Open Graph card
//   static/img/article-borrow-checker.png — article Open Graph card
//   static/img/favicon.ico                — 16/32/48 px, from static/img/favicon.svg
// Text is converted to outlines with opentype.js (static @fontsource weights),
// so rendering doesn't depend on system fonts installed on the machine.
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

/** Text as an SVG path, with tracking in em (e.g. -0.025). Returns [d, advance]. */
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

const C = {
  bg: '#0a0b0d',
  surface: '#101216',
  ink: '#edf0f5',
  muted: '#8c95a6',
  gold: '#eab844',
  goldDeep: '#c99626',
  server: '#58a6e8',
  line: '#222630',
  tick: '#4f5a6e',
};

const W = 1200;
const H = 630;
const PAD = 56;
const X = 104;

// Isometric Engine Blueprint brand mark scaled to `size` at (x, y).
function brandMark(x, y, size) {
  const s = size / 24;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M2 6V2H6M18 2H22V6M2 18V22H6M18 22H22V18" stroke="${C.tick}" stroke-width="1.4" stroke-linecap="square" fill="none"/>
    <polygon points="12,4.4 17.6,7.7 12,11 6.4,7.7" fill="${C.gold}"/>
    <polygon points="5.8,9 11.2,12.2 11.2,19.1 5.8,15.9" fill="${C.goldDeep}"/>
    <polygon points="18.2,9 12.8,12.2 12.8,19.1 18.2,15.9" fill="${C.server}"/>
  </g>`;
}

function cornerTick(cx, cy) {
  return `<path d="M${cx - 6} ${cy}H${cx + 6}M${cx} ${cy - 6}V${cy + 6}" stroke="${C.tick}" stroke-width="1.5"/>`;
}

function baseFrame(bodySvg) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity="0.032"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <!-- Architectural Blueprint frame -->
  <rect x="${PAD}" y="${PAD}" width="${W - 2 * PAD}" height="${H - 2 * PAD}" fill="${C.surface}" fill-opacity="0.72" stroke="${C.line}" stroke-width="1.5"/>
  <rect x="${PAD}" y="${PAD}" width="320" height="3" fill="${C.gold}"/>
  <rect x="${PAD + 320}" y="${PAD}" width="160" height="3" fill="${C.server}"/>
  ${cornerTick(PAD, PAD)}
  ${cornerTick(W - PAD, PAD)}
  ${cornerTick(PAD, H - PAD)}
  ${cornerTick(W - PAD, H - PAD)}
  <!-- Bottom metadata hairline -->
  <line x1="${X}" y1="${H - 134}" x2="${W - X}" y2="${H - 134}" stroke="${C.line}" stroke-width="1"/>
  ${bodySvg}
</svg>`;
}

const maxTextW = W - 2 * X;

// ---- Main site Open Graph card ------------------------------------------
const [brandWord] = textPath(grotesk, 'Conjure', X + 54, 152, 40, -0.025);
const [specTag] = textPath(geist, 'AOT GAME-STATE ENGINE · .NET / UNITY', X + 235, 148, 20, 0.08);
const [mainLine1, mainW1] = textPath(grotesk, 'Build game state once.', X, 294, 74, -0.03);
const [mainLine2, mainW2] = textPath(grotesk, 'Without sync drift or economy bugs.', X, 378, 56, -0.025);
const [mainFoot] = textPath(geist, 'IL2CPP-ready Unity client + self-hosted .NET server · conjuredb.com', X, 536, 25);

if (mainW1 > maxTextW || mainW2 > maxTextW) {
  throw new Error(`Main card headline too wide: line1=${mainW1}, line2=${mainW2}, max=${maxTextW}`);
}

const mainSvg = baseFrame(`
  ${brandMark(X, 114, 42)}
  <path d="${brandWord}" fill="${C.ink}"/>
  <path d="${specTag}" fill="${C.server}"/>
  <path d="${mainLine1}" fill="${C.ink}"/>
  <path d="${mainLine2}" fill="${C.gold}"/>
  <path d="${mainFoot}" fill="${C.muted}"/>
`);

await sharp(Buffer.from(mainSvg)).png({compressionLevel: 9}).toFile('static/img/social-card.png');

// ---- Article Open Graph card --------------------------------------------
const [artKicker] = textPath(geist, 'CONJURE // CASE STUDY 01', X, 148, 22, 0.09);
const [artLine1, artW1] = textPath(grotesk, 'A Borrow Checker', X, 296, 80, -0.03);
const [artLine2, artW2] = textPath(grotesk, 'for Game Economies', X, 386, 80, -0.03);
const [artFoot] = textPath(geist, 'Catching cross-partition dupe bugs before runtime · conjuredb.com', X, 536, 25);

if (artW1 > maxTextW || artW2 > maxTextW) {
  throw new Error(`Article card headline too wide: line1=${artW1}, line2=${artW2}, max=${maxTextW}`);
}

const articleSvg = baseFrame(`
  ${brandMark(W - X - 44, 114, 44)}
  <path d="${artKicker}" fill="${C.gold}"/>
  <path d="${artLine1}" fill="${C.ink}"/>
  <path d="${artLine2}" fill="${C.gold}"/>
  <path d="${artFoot}" fill="${C.muted}"/>
`);

await sharp(Buffer.from(articleSvg)).png({compressionLevel: 9}).toFile('static/img/article-borrow-checker.png');

// ---- Closed Worlds article cover (.webp) & Open Graph card (.png) -------
const closedSvg = readFileSync('static/img/closed-worlds-cover.svg');
await sharp(closedSvg, {density: 144}).resize(1280, 720).webp({quality: 92}).toFile('static/img/closed-worlds-cover.webp');

const [cwKicker] = textPath(geist, 'CONJURE // ESSAY 03', X, 148, 22, 0.09);
const [cwLine1, cwW1] = textPath(grotesk, 'Programmers Aren’t Dying', X, 294, 68, -0.03);
const [cwLine2, cwW2] = textPath(grotesk, 'They’re Designing “Closed Worlds”', X, 378, 52, -0.025);
const [cwFoot] = textPath(geist, 'Solving the AI validation problem with verifiable DSLs · conjuredb.com', X, 536, 24);

if (cwW1 > maxTextW || cwW2 > maxTextW) {
  throw new Error(`Closed Worlds card headline too wide: line1=${cwW1}, line2=${cwW2}, max=${maxTextW}`);
}

const cwOgSvg = baseFrame(`
  ${brandMark(W - X - 44, 114, 44)}
  <path d="${cwKicker}" fill="${C.gold}"/>
  <path d="${cwLine1}" fill="${C.ink}"/>
  <path d="${cwLine2}" fill="${C.gold}"/>
  <path d="${cwFoot}" fill="${C.muted}"/>
`);

await sharp(Buffer.from(cwOgSvg)).png({compressionLevel: 9}).toFile('static/img/article-closed-worlds.png');

// ---- favicon.ico with PNG-encoded entries from static/img/favicon.svg ---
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
console.log('wrote Engine Blueprint social cards and favicon.ico');
