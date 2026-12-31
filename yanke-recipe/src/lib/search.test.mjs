import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { find, near } from './search.mjs';

// 実際のデータで確かめる
const read = (n) => JSON.parse(readFileSync(new URL(`../../data/${n}`, import.meta.url), 'utf8'));
const recipes = read('recipes.json');
const aliases = read('aliases.json');
const covers = read('cover-names.json');
const starters = read('starters.json');
const idx = recipes.map((r) => ({ t: r.title, l: r.likes, d: r.date, c: [...r.types, ...r.occasions, ...(r.dressing ? ['ドレッシング・ソース'] : []), ...r.months.map((m) => `m${m}`)], n: covers[r.id], tk: r.search.title_keys, ik: r.search.ingredient_keys, x: r.search.text }));
const q = (o) => find(idx, o, aliases);
const names = (o) => q(o).map((r) => r.t);

test('IDと写真がすべてそろっている', () => {
  assert.equal(new Set(recipes.map((r) => r.id)).size, recipes.length);
  assert.equal(new Set(recipes.map((r) => r.photo)).size, recipes.length);
  assert.ok(recipes.every((r) => r.title && r.url && r.ingredients.length));
});
test('書き方が違っても同じ結果になる', () => {
  for (const g of [['ホタテ', 'ほたて', '帆立', 'ﾎﾀﾃ'], ['いちじく', 'イチジク', '無花果'], ['エビ', 'えび', '海老']]) {
    const first = names({ q: g[0] });
    assert.ok(first.length > 5, g[0]);
    for (const w of g) assert.deepEqual(names({ q: w }), first, w);
  }
});
test('料理名に含むものが先に並ぶ', () => {
  const hit = q({ q: 'ホタテ' }).map((r) => r.tk.includes('ホタテ'));
  assert.ok(hit.lastIndexOf(true) < (hit.indexOf(false) === -1 ? Infinity : hit.indexOf(false)));
});
test('並び替え', () => {
  const p = q({ q: 'ホタテ', sort: 'popular' }).map((r) => r.l);
  assert.deepEqual(p, [...p].sort((a, b) => b - a));
  const n = q({ sort: 'new' }).map((r) => r.d);
  assert.deepEqual(n, [...n].sort().reverse());
});
test('空白で区切ると両方を含むものだけ', () => {
  const both = q({ q: 'みかん　ブリ' });
  assert.ok(both.length > 0);
  assert.ok(both.every((r) => r.ik.includes('ブリ') && r.x.includes('みかん')));
});
test('イカでスイカだけのレシピを拾わない', () => assert.ok(!names({ q: 'いか' }).includes('スイカのガスパチョ')));
test('カテゴリで絞れる・該当なしは0件', () => {
  assert.ok(q({ cat: recipes[0].types[0] }).every((r) => r.c.includes(recipes[0].types[0])));
  assert.equal(q({ q: 'ありえない食材' }).length, 0);
});
test('分類の名前と言いかえで探せる', () => {
  for (const [w, c] of [['お正月', 'お正月'], ['おせち', 'お正月'], ['記念日', '記念日・クリスマス'], ['おつまみ', 'お酒に合う'], ['スイーツ', 'デザート・ドリンク'], ['12月', 'm12']]) {
    const hit = q({ q: w });
    for (const r of idx.filter((x) => x.c.includes(c))) assert.ok(hit.includes(r), `${w} ${r.t}`);
  }
  assert.ok(q({ q: 'クリスマス 牛肉' }).every((r) => r.ik.includes('牛肉')));
});
test('写真に入っている料理名で探せる', () => {
  for (const [id, name] of Object.entries(covers)) for (const w of [name, name.replace(/ /g, '')]) assert.ok(q({ q: w }).includes(idx[recipes.findIndex((r) => r.id === id)]), w);
});
test('続けて打った言葉を分ける', () => {
  for (const [a, b] of [['ブリみかん', 'ブリ みかん'], ['鯛と金柑', '鯛 金柑'], ['お酒に合う魚', 'お酒に合う 魚'], ['ほたて柚子', 'ホタテ 柚子'], ['お正月ブリ', 'お正月 ブリ']]) {
    assert.ok(names({ q: b }).length > 0, b);
    assert.deepEqual(new Set(names({ q: a })), new Set(names({ q: b })), a);
  }
});
test('鶏むねと鶏ももを区別し、鶏肉では両方を出す', () => {
  const mune = names({ q: '鶏むね' }), momo = names({ q: '鶏もも' }), all = names({ q: '鶏肉' });
  assert.ok(mune.includes('しっとり鶏胸肉と塩レモンバターソース') && !mune.includes('鶏もものクリーム煮'));
  assert.ok(momo.includes('鶏もものクリーム煮') && !momo.includes('しっとり鶏胸肉と塩レモンバターソース'));
  assert.ok([...mune, ...momo].filter((t) => !/牛/.test(t)).every((t) => all.includes(t)));
  assert.ok(!names({ q: '桃' }).includes('鶏もものクリーム煮'));
});
test('0品のときは近い料理を出す', () => {
  assert.equal(q({ q: 'ホタテ ドリアン' }).length, 0);
  assert.ok(near(idx, 'ホタテ ドリアン', aliases).every((r) => r.ik.includes('ホタテ')));
  assert.ok(near(idx, 'カルパッチョン', aliases)[0].t.includes('カルパッチョ'));
  assert.equal(near(idx, 'zzzz', aliases).length, 0);
});
test('前菜・サラダは、すべて細かい分類のどれかに入っている', () => {
  const inType = recipes.filter((r) => r.types.includes('前菜・サラダ')).map((r) => r.photo);
  const placed = new Set(Object.values(starters).flat());
  assert.deepEqual(inType.filter((p) => !placed.has(p)), []);
  assert.deepEqual([...placed].filter((p) => !inType.includes(p)), []);
});
