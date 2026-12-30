// 整形済みデータ（recipes_clean.json）から、サイトに要る項目だけを data/ に取り込む。
// 同じフォルダにある dressings.json（ドレッシング）と pantry.json（常備品）も取り込む。
// 使い方: node scripts/import.mjs <recipes_clean.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { reflow } from '../src/lib/reflow.mjs';
import { mend } from './mend.mjs';

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const data = (n) => new URL(`../data/${n}`, import.meta.url);
const src = read(process.argv[2]);
const covers = read(data('titles-from-covers.json')); // 表紙写真に入っている料理名（本人の確認待ち）

// 紹介文から、分量などの項目と毎回の決まり文句を除く
const JUNK = /分量|時間|難易度|レシピはこちら|作り方はこちら|どんなコメント|お家で本格レシピ|コメント欄|コメントして|^[①-⑳]|^【.*】$|^[ー—\-\s]+$/;
// 宣伝や期限切れのクーポンを含む長い文は載せず、短い紹介だけを使う
const PROMO = /@|%|円|クーポン|キャンペーン|フォロワー|保存して|https?:|\.com|「.*」$|『|美味しそう！と思った/;
const lines = (s) => (s ?? '').split(/[\n\u2028]/).map((l) => l.trim()).filter((l) => l && !JUNK.test(l)).join('\n');
const tidyIntro = (s, title) => {
  const t = lines(s);
  return t.length <= 140 && !PROMO.test(t) && !title.includes(t) && !t.includes(title) ? t : '';
};

// アルペンザルツの案件は、レシピの表記を「塩」に置き換えていて商品が出てこないので、PR表記を付けない（本人の希望、2026-12-30）。
// 記録としての pr は残す。画面の文字に商品名が残っていれば、表記を付けたままにする
const labelPr = (r, brand) => ({ ...r, prLabel: r.pr && !(/アルペンザルツ/.test(brand ?? '')
  && !/アルペンザルツ/.test(JSON.stringify([r.title, r.intro, r.ingredients, r.steps, r.notes]))) });

// 鶏むね肉と鶏もも肉のように、同じ肉でも部位で選びたいものは、部位の名前でも探せるようにする。「鶏肉」では今までどおり全部が出る
const PARTS = [
  ['鶏もも肉', '鶏肉', /[鶏鳥]もも/, ['鶏もも', '鳥もも肉', '鳥もも', 'とりもも', 'もも肉']],
  ['鶏むね肉', '鶏肉', /[鶏鳥](むね|ムネ|胸)/, ['鶏むね', '鶏胸肉', '鶏胸', '鳥胸肉', '鳥むね肉', '鳥むね', 'とりむね', 'むね肉', '胸肉']],
  ['ささみ', '鶏肉', /ささみ/, ['鶏ささみ', '鶏ささみ肉']],
  ['手羽', '鶏肉', /手羽/, ['手羽元', '手羽先']],
  ['鶏ひき肉', '鶏肉', /[鶏鳥](ムネ)?(ひき|挽|ミンチ)/, ['鶏挽肉', '鶏挽き肉', '鶏ミンチ', '鳥ミンチ', '鳥ムネミンチ']],
  ['サラダチキン・鶏ハム', '鶏肉', /サラダチキン|[鶏鳥]ハム|鶏胸肉ハム/, ['サラダチキン', '鶏ハム']],
  ['豚ヒレ肉', '豚肉', /豚ヒレ/, ['豚ヒレ', '豚ひれ肉']],
  ['豚バラ肉', '豚肉', /豚バラ/, ['豚バラ', '豚バラ塊肉']],
  ['豚ロース肉', '豚肉', /豚(肩)?ロース/, ['豚ロース', '豚肩ロース', '豚肩ロース肉']],
  ['豚ひき肉', '豚肉', /豚(ひき|挽|ミンチ)/, ['豚挽肉', '豚ミンチ']],
  ['牛もも肉', '牛肉', /牛もも|牛ステーキ\(もも/, ['牛もも', '牛ももステーキ肉', 'もも肉']],
  ['牛ヒレ肉', '牛肉', /牛ヒレ/, ['牛ヒレ', '牛ひれ肉']],
  ['牛スジ', '牛肉', /牛(スジ|すじ)/, ['牛すじ', 'すじ肉']],
  ['牛スネ肉', '牛肉', /牛(スネ|すね)/, ['牛スネ', 'すね肉']],
  ['牛ひき肉', '牛肉', /牛(ひき|挽|ミンチ)/, ['牛挽肉', '牛ミンチ']],
];
const partsIn = (...names) => PARTS.filter(([, , re]) => names.some((n) => re.test(n ?? ''))).map(([k]) => k);
const aliases = structuredClone(src.ingredient_aliases);
for (const [key, whole, , words] of PARTS) {
  aliases[whole] = aliases[whole].filter((w) => w !== key && !words.includes(w));
  aliases[key] = [key, ...words];
}

// まとめ投稿など、ほかの投稿と重複するレシピは載せない。古いURLは残したほうへ送る（astro.config.mjs）
const shown = src.recipes.filter((r) => !r.hidden).map(mend);
const moved = Object.fromEntries(src.recipes.filter((r) => r.hidden && r.merged_into).map((r) => [r.id, r.merged_into]));
const recipes = shown.map((r) => labelPr({
  id: r.id,
  photo: r.image.match(/(\d{3})_/)[1],
  title: covers[r.id] ?? r.title,
  titleCheck: r.id in covers || ['candidate', 'unextracted'].includes(r.title_status),
  date: r.date, likes: r.likes, pr: r.is_pr, url: r.instagram_url,
  intro: tidyIntro(r.intro, covers[r.id] ?? r.title),
  servings: r.servings, time: r.time, difficulty: r.difficulty,
  ingredients: r.ingredient_groups.map((g) => ({
    name: g.name,
    items: g.items.map((i) => (i.type === 'note' ? { note: i.text } : { name: i.name, amount: i.amount, parts: i.amount_parts })),
  })),
  steps: r.steps, notes: r.cooking_notes, review: r.needs_review,
  types: r.types, occasions: r.occasions, dressing: r.has_dressing, products: r.uses_products ?? [],
  seafoodFruit: r.categories.includes('魚介×旬の果物'),
  months: r.season_months,
  // アルペンザルツの名前は検索用の文字からも除く（data の products と pr には記録として残る）
  search: {
    title_keys: [...r.search.title_keys, ...partsIn(covers[r.id] ?? r.title)],
    ingredient_keys: [...r.search.ingredient_keys, ...partsIn(covers[r.id] ?? r.title, ...r.ingredient_groups.flatMap((g) => g.items.map((i) => i.name)))],
    text: r.search.text.split(' ').filter((w) => !w.includes('あるぺんざるつ')).join(' ') },
}, r.pr_brand));
if (new Set(recipes.map((r) => r.id)).size !== recipes.length) throw new Error('IDが重複しています');
writeFileSync(data('recipes.json'), JSON.stringify(recipes, null, 1) + '\n');
writeFileSync(data('aliases.json'), JSON.stringify(aliases, null, 1) + '\n');

const ids = new Set(recipes.map((r) => r.id));
const likes = new Map(recipes.map((r) => [r.id, r.likes]));
const live = (list) => [...new Set(list.map((id) => moved[id] ?? id))].filter((id) => ids.has(id)).sort((a, b) => likes.get(b) - likes.get(a));
const folder = dirname(process.argv[2]);
const dressings = read(join(folder, 'dressings.json')).map((d) => ({
  id: d.id, name: d.name, group: d.group, basic: d.basic,
  items: d.items.map((i) => ({ name: i.name, amount: i.amount, parts: i.amount_parts })),
  steps: d.steps.map((s) => reflow(s)), note: d.note, pairs: d.pairs, recipes: live(d.recipes),
  fits: Object.fromEntries(Object.entries(d.pairs_by_recipe).map(([id, foods]) => [moved[id] ?? id, foods])), // 料理ごとの合う食材
}));
const pantry = read(join(folder, 'pantry.json')).map((p) => ({ name: p.name, group: p.group, recipes: live(p.recipes) }));
if (Object.values(moved).some((id) => !ids.has(id))) throw new Error('転送先のレシピがありません');
if (/アルペンザルツ/.test(JSON.stringify([dressings, pantry]))) throw new Error('アルペンザルツの表記が残っています');
for (const [n, v] of Object.entries({ dressings, pantry, moved })) writeFileSync(data(`${n}.json`), JSON.stringify(v, null, 1) + '\n');
console.log('ドレッシング', dressings.length, '/ 常備品', pantry.length, '/ 重複として外した', Object.keys(moved).length);
console.log(recipes.length, '件 / 料理名の確認待ち', recipes.filter((r) => r.titleCheck).length);
