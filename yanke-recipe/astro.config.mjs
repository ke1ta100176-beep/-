import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL, // 共有用画像のURLに使う。公開先が決まったら設定する
  output: 'static',
  trailingSlash: 'always',
});
