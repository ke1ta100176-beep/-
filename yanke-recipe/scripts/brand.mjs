// 公式ロゴ（brand/）から、サイトで使う大きさの画像とアイコンを作る。形と色は変えない。
// 使い方: node scripts/brand.mjs
import sharp from 'sharp';

const root = new URL('../', import.meta.url).pathname;
const src = (c) => `${root}brand/logo-${c}.png`;
const PAPER = '#ffffff', NAVY = '#3b5a6e';
// 丸い印だけを切り出す（元画像の左上）
const mark = (c) => sharp(src(c)).extract({ left: 0, top: 0, width: 370, height: 370 }).png().toBuffer();

for (const c of ['navy', 'white']) {
  await sharp(src(c)).resize({ width: 480 }).webp({ lossless: true }).toFile(`${root}public/brand/logo-${c}.webp`);
  await sharp(await mark(c)).resize(144).webp({ lossless: true }).toFile(`${root}public/brand/mark-${c}.webp`);
}
// ページ上部用。手書きの「やんけ」と「RECIPE BOOK」を横に並べる
const part = async (area, size) => sharp(await sharp(await sharp(src('navy')).extract(area).png().toBuffer()).trim().toBuffer()).resize(size).png().toBuffer({ resolveWithObject: true });
const hand = await part({ left: 0, top: 400, width: 825, height: 445 }, { height: 200 });
const word = await part({ left: 0, top: 856, width: 825, height: 79 }, { width: 500 });
await sharp({ create: { width: hand.info.width + 44 + word.info.width, height: 200, channels: 4, background: { r: 59, g: 90, b: 110, alpha: 0 } } })
  .composite([{ input: hand.data, left: 0, top: 0 }, { input: word.data, left: hand.info.width + 44, top: 118 }])
  .webp({ lossless: true }).toFile(`${root}public/brand/header-navy.webp`);
const icon = async (size, inner, bg, c, file) => sharp({ create: { width: size, height: size, channels: 4, background: bg } })
  .composite([{ input: await sharp(await mark(c)).resize(Math.round(size * inner)).toBuffer() }]).png().toFile(`${root}public/${file}`);
await icon(64, 1, { r: 0, g: 0, b: 0, alpha: 0 }, 'navy', 'favicon.png');
await icon(180, 0.7, NAVY, 'white', 'apple-touch-icon.png');
await icon(192, 0.7, NAVY, 'white', 'brand/icon-192.png');
await icon(512, 0.62, NAVY, 'white', 'brand/icon-512.png');
await sharp({ create: { width: 1200, height: 630, channels: 3, background: PAPER } })
  .composite([{ input: await sharp(src('navy')).resize({ height: 470 }).toBuffer() }]).png().toFile(`${root}public/brand/share.png`);
