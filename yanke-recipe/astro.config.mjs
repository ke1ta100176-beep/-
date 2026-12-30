import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';

// 重複として外したレシピのURLを、残したほうへ送る
const moved = JSON.parse(readFileSync(new URL('./data/moved.json', import.meta.url), 'utf8'));

export default defineConfig({
  // 共有用画像のURLに使う。画像の生成に時間がかかるので、手元では SITE_URL を渡したときだけ作る
  site: process.env.SITE_URL ?? (process.env.WORKERS_CI ? 'https://yanke-recipe.ke1ta100176.workers.dev' : undefined),
  output: 'static',
  trailingSlash: 'always',
  redirects: Object.fromEntries(Object.entries(moved).map(([from, to]) => [`/recipes/${from}/`, `/recipes/${to}/`])),
});
