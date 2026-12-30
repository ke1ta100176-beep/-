import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scaleAmount, scaleServings } from './amount.mjs';

const recipes = JSON.parse(readFileSync(new URL('../../data/recipes.json', import.meta.url), 'utf8'));
const p = (value, after = '', before = '', value_to = null) => ({ before, value, value_to, after });

test('分数・単位・幅のある分量', () => {
  assert.equal(scaleAmount('1/2個分', p(0.5, '個分'), 2), '1個分');
  assert.equal(scaleAmount('大さじ1/2', p(0.5, '', '大さじ'), 3), '大さじ1と1/2');
  assert.equal(scaleAmount('1/3個', p(0.3333, '個'), 3), '1個');
  assert.equal(scaleAmount('1/6個', p(0.1667, '個'), 2), '1/3個');
  assert.equal(scaleAmount('1.5g', p(1.5, 'g'), 3), '4.5g');
  assert.equal(scaleAmount('100〜150g', p(100, 'g', '', 150), 2), '200〜300g');
});
test('適量や1倍はそのまま', () => {
  assert.equal(scaleAmount('適量', null, 3), '適量');
  assert.equal(scaleAmount(null, null, 2), '');
  assert.equal(scaleAmount('大匙１', p(1, '', '大さじ'), 1), '大匙１');
});
test('人数', () => {
  assert.equal(scaleServings('2〜3人前', 2), '4〜6人前（2倍）');
  assert.equal(scaleServings('約2人前', 3), '約6人前（3倍）');
  assert.equal(scaleServings('パウンド型1個分', 2), 'パウンド型1個分の2倍');
  assert.equal(scaleServings(null, 2), '2倍');
});
test('全レシピの分量が、2倍・3倍で読める形になる', () => {
  for (const r of recipes) for (const g of r.ingredients) for (const i of g.items) {
    if (!i.parts) continue;
    for (const k of [2, 3]) {
      const s = scaleAmount(i.amount, i.parts, k);
      assert.doesNotMatch(s, /NaN|undefined|\d\.\d{2,}/, `${r.title} ${i.name}`);
    }
  }
});
