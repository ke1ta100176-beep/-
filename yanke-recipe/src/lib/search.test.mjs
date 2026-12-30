import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { find } from './search.mjs';

// 実際のデータで確かめる
const read = (n) => JSON.parse(readFileSync(new URL(`../../data/${n}`, import.meta.url), 'utf8'));
const recipes = read('recipes.json');
const aliases = read('aliases.json');
const idx = recipes.map((r) => ({ t: r.title, l: r.likes, d: r.date, c: [...r.types, ...r.occasions], tk: r.search.title_keys, ik: r.search.ingredient_keys, x: r.search.text }));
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
