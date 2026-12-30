import { defineConfig } from 'astro/config';

export default defineConfig({
  // 共有用画像のURLに使う。画像の生成に時間がかかるので、手元では SITE_URL を渡したときだけ作る
  site: process.env.SITE_URL ?? (process.env.WORKERS_CI ? 'https://yanke-recipe.ke1ta100176.workers.dev' : undefined),
  output: 'static',
  trailingSlash: 'always',
});
