# やんけ RECIPE BOOK

@yanke_recipe のレシピを探して読むための静的サイト（Astro）。公開前なので、検索エンジンには載らない設定にしてある。

```
npm ci
npm run dev      # 手元で表示
npm test         # 検索のテスト
npm run build    # dist/ に出力
```

- `data/recipes.json`: サイトが読むデータ。`node scripts/import.mjs <recipes_clean.json>` で作り直す（直接は編集しない）
- `scripts/mend.mjs`: 取り込むときに、補足が作り方に混ざったもの、見出しや番号の乱れ、誤字を直し、加熱の注意を足す
- `data/aliases.json`: 「ホタテ・帆立」のような表記の揺れの辞書（同じ手順で作られる）
- `data/dressings.json`、`data/pantry.json`: ドレッシングのページと、常備品のページのデータ（同じ手順で作られる）
- `data/moved.json`: まとめ投稿などの重複として外したレシピと、残したレシピの対応。古いURLは残したほうへ送る（同じ手順で作られる）
- `data/starters.json`: 数が多い「前菜・サラダ」の細かい分け方。写真の番号（`data/recipes.json` の `photo`）を並べてある。2つに入れてもよい。レシピを足したらここにも足す（漏れはテストでわかる）
- `data/titles-from-covers.json`: 表紙写真から読み取った料理名。取り込み時に優先する（運営者の確認待ち）
- `public/photos/`: `node scripts/photos.mjs <写真フォルダ>` で作る
- `data/kitchen.json`: 「やんけの愛用品」に載せる品。1品ごとに `name` のほか、`detail`（種類）、`why`（本人の一言）、`image`（`public/goods/` に置いた画像のパス）、`link`（楽天アフィリエイトのリンク）、`pr`（案件の商品）を書ける。ないものは表示されない。`check` は本人への確認事項で、画面には出ない。画像に使えるのは、本人の写真、メーカーの許可を得た画像、楽天アフィリエイトのリンク作成画面の画像（切り抜きや文字入れは不可で、`link` も必要）だけ
- `data/site.json`: `openchat` にLINEオープンチャットの招待リンクを入れると、合言葉の入力画面、トップ、紹介ページに参加の案内が出る。発言なしで運営するので、感想や写真の送り先はInstagramにする
- `brand/`: 公式ロゴの元画像。`node scripts/brand.mjs` でアイコンなどを作る。形と色は変えない
- `SITE_URL=https://… npm run build` とすると、共有したときの画像が有効になる

## 配信

Cloudflare Workers Builds が、作業用ブランチへの push のたびにサイトを作り直して配信する（設定は `wrangler.jsonc`、Node.js の版は `.node-version`）。Cloudflare 側の設定は、Root directory が `/yanke-recipe`、Build command が `npm run build`、Deploy command が `npx wrangler deploy`。

## 合言葉

オープンチャットの参加者だけが見られるように、`worker/` がページ、写真、検索データの手前で合言葉を確かめる。

- 合言葉を変えるときは `printf %s '新しい合言葉' | node scripts/passcode.mjs` を実行し、`worker/passcode.json` をコミットする。合言葉そのものは、コードやコミットには書かない
- `worker/passcode.json` は確かめるための値だけだが、短い合言葉は総当たりで見つけられる。リポジトリは非公開にしておく
- 合言葉を変えると、前の合言葉で入った人も入れ直しになる。変えなければ180日は入れ直さずに済む
- 無料プランの上限は1日10万回の読み込み。超えると、日本時間の朝9時までサイトが開かなくなる
