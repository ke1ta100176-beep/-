import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { reflow } from './reflow.mjs';
import { stepItems } from './stepitems.mjs';
const recipes = JSON.parse(readFileSync(new URL('../../data/recipes.json', import.meta.url), 'utf8'));

test('文の途中の改行をつなぎ、文の終わりで改行する', () => {
  assert.equal(reflow('ブリを薄めにスライスして\nバットに並べる。\nオリーブオイル、塩、柚子の皮を散らし\n密着ラップをする。'),
    'ブリを薄めにスライスして、バットに並べる。\nオリーブオイル、塩、柚子の皮を散らし、密着ラップをする。');
  assert.equal(reflow('チキンブイヨン、ケッパー\nアンチョビ\nレバーを加えて\n弱火で煮込む。'), 'チキンブイヨン、ケッパー、アンチョビ、レバーを加えて、弱火で煮込む。');
  assert.equal(reflow('中央に❷の\nかぶを盛る。塩をふる。'), '中央に❷のかぶを盛る。\n塩をふる。');
  assert.equal(reflow('皮を剥く\n種を取る'), '皮を剥く\n種を取る');
});
test('工程の材料は、実在する材料だけを1回ずつ出す', () => {
  for (const r of recipes) {
    const all = stepItems(r.ingredients, r.steps).flat();
    assert.equal(new Set(all.map(String)).size, all.length, r.title);
    for (const [g, i] of all) assert.ok('name' in r.ingredients[g].items[i], r.title);
  }
});
test('まとめて指した材料と、飾りの材料を取り違えない', () => {
  const names = (g, s) => stepItems(g, s).map((x) => x.map(([a, b]) => g[a].items[b].name));
  const g = [{ name: null, items: [{ name: 'サーモン' }, { name: '塩' }] }, { name: 'ドレッシング', items: [{ name: 'はちみつ' }, { name: 'ミント' }] }];
  assert.deepEqual(names(g, [{ text: 'ドレッシングの材料を混ぜる。' }, { text: 'サーモンに塩をふる。' }, { text: '塩をふり、ミントを添える。' }]), [['はちみつ'], ['サーモン'], ['ミント']]);
  assert.deepEqual(names([{ name: null, items: [{ name: '塩' }, { name: '水' }] }], [{ text: '水気を拭き、塩こしょうをふる。' }]), [[]]);
});
