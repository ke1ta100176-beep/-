// 保存済みの写真を、一覧用（4:5）と詳細用に縮めて public/photos に置く。
// 使い方: node scripts/photos.mjs <写真フォルダ>
import sharp from 'sharp';
import { readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const src = process.argv[2];
const out = new URL('../public/photos/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const files = readdirSync(src).filter((f) => /^\d{3}_.*\.jpg$/.test(f));
let next = 0;
const work = async () => {
  while (next < files.length) {
    const f = files[next++];
    const n = f.slice(0, 3);
    if (existsSync(join(out, `${n}-l.webp`))) continue;
    const img = sharp(join(src, f)).resize(1080, 1350, { fit: 'cover' });
    await img.clone().resize(440, 550).webp({ quality: 66 }).toFile(join(out, `${n}-s.webp`));
    await img.clone().resize(800, 1000).webp({ quality: 66 }).toFile(join(out, `${n}-l.webp`));
  }
};
await Promise.all(Array.from({ length: 4 }, work));
console.log(files.length, '枚');
