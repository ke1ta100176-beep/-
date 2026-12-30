# ヤンケレシピ帳

@yanke_recipe のレシピを探して読むための静的サイト（Astro）。公開前なので、検索エンジンには載らない設定にしてある。

```
npm ci
npm run dev      # 手元で表示
npm test         # 検索のテスト
npm run build    # dist/ に出力
```

- `data/recipes.json`: サイトが読むデータ。`node scripts/import.mjs <recipes_clean.json>` で作り直す（直接は編集しない）
- `data/aliases.json`: 「ホタテ・帆立」のような表記の揺れの辞書（同じ手順で作られる）
- `data/titles-from-covers.json`: 表紙写真から読み取った料理名。取り込み時に優先する（運営者の確認待ち）
- `public/photos/`: `node scripts/photos.mjs <写真フォルダ>` で作る
- `data/kitchen.json`: 「ヤンケの愛用品」に載せる調味料（運営者の確認待ち）
- `brand/`: 公式ロゴの元画像。`node scripts/brand.mjs` でアイコンなどを作る。形と色は変えない
- `SITE_URL=https://… npm run build` とすると、共有したときの画像が有効になる

## 配信

Cloudflare Workers Builds が、作業用ブランチへの push のたびにサイトを作り直して配信する（設定は `wrangler.jsonc`、Node.js の版は `.node-version`）。Cloudflare 側の設定は、Root directory が `/yanke-recipe`、Build command が `npm run build`、Deploy command が `npx wrangler deploy`。
