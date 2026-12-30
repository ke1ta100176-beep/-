import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  redirects: { '/': '/recipes/' }, // トップページができるまでの仮の入口
});
