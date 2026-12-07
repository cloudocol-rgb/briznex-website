// Generates the site icons from the provisional "level b" symbol (doc 05 §8.1; WP-08A).
// Run from apps/web: node scripts/brand/generate-icons.mjs
// Needs Playwright with Chromium (development-only; not a repository dependency).
// Writes src/app/icon.svg (standard symbol), src/app/favicon.ico (16 px small variant + 32 px
// standard) and src/app/apple-icon.png (180 px standard). Provisional until B-04 is resolved.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? 'playwright');
const INDIGO = '#4650B3';

export const standard = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${INDIGO}"/><path d="M10.4 6.6v18.8" stroke="#fff" stroke-width="3.4" stroke-linecap="round" fill="none"/><rect x="10.4" y="13.1" width="12.6" height="12.3" rx="6.15" fill="none" stroke="#fff" stroke-width="3.4"/><path d="M14.9 19.25h3.6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`;
// Small variant (16-24 px): no level line, heavier stroke, larger bowl, tile radius 7.
const small = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="${INDIGO}"/><path d="M10.2 6v19.6" stroke="#fff" stroke-width="4.6" stroke-linecap="round" fill="none"/><rect x="10.2" y="12.2" width="13.6" height="13.6" rx="6.8" fill="none" stroke="#fff" stroke-width="4.6"/></svg>`;

async function png(browser, svg, size) {
  const page = await browser.newPage({
    viewport: { width: size, height: size },
    deviceScaleFactor: 1,
  });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`,
  );
  const buf = await page.screenshot({
    omitBackground: true,
    clip: { x: 0, y: 0, width: size, height: size },
  });
  await page.close();
  return buf;
}

/** ICO container holding PNG images (supported by all current browsers). */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((i) => i.data)]);
}

const browser = await chromium.launch();
writeFileSync('src/app/icon.svg', standard + '\n');
writeFileSync(
  'src/app/favicon.ico',
  ico([
    { size: 16, data: await png(browser, small, 16) },
    { size: 32, data: await png(browser, standard, 32) },
  ]),
);
writeFileSync('src/app/apple-icon.png', await png(browser, standard, 180));
await browser.close();
console.log('icons written: src/app/icon.svg, src/app/favicon.ico, src/app/apple-icon.png');
