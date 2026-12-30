// レシピのURLを共有したときの画像。左に料理の写真、右に公式ロゴ。ビルド時に作る
import sharp from 'sharp';
import { recipes } from '../../lib/recipes';

export const getStaticPaths = () => // 公開先のURLがないと使われないので、手元のビルドでは作らない
  import.meta.env.SITE ? recipes.map((r) => ({ params: { photo: r.photo } })) : [];

let logo: Promise<Uint8Array> | undefined;
export const GET = async ({ params }: { params: { photo: string } }) => {
  logo ??= sharp('brand/logo-navy.png').resize({ height: 380 }).png().toBuffer();
  const photo = await sharp(`public/photos/${params.photo}-l.webp`).resize(504, 630).toBuffer();
  const image = await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#ffffff' } })
    .composite([{ input: photo, left: 0, top: 0 }, { input: await logo, left: 684, top: 125 }])
    .jpeg({ quality: 78 }).toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
};
