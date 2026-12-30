import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mend } from '../../scripts/mend.mjs';
const base = { id: 'x', caption_raw: '', cooking_notes: [], ingredient_groups: [] };
const step = (label, text, section = null) => ({ section, label, text });
const recipes = JSON.parse(readFileSync(new URL('../../data/recipes.json', import.meta.url), 'utf8'));

test('補足の続きを、作り方から補足へ戻す', () => {
  const r = mend({ ...base, caption_raw: '4.皿に盛る。\n\n＊アーモンドは130℃のオーブンで\n　15分ほど焼いたもの。\n\nRecipe by', cooking_notes: ['アーモンドは130℃のオーブンで'], steps: [step('4', '皿に盛る。\n15分ほど焼いたもの。')] });
  assert.deepEqual([r.steps[0].text, r.cooking_notes], ['皿に盛る。', ['アーモンドは130℃のオーブンで15分ほど焼いたもの。']]);
});
test('見出しだけの工程を見出しにし、番号の白黒をそろえる', () => {
  const r = mend({ ...base, steps: [step('1', '*[肉]'), step('①', '拭く。'), step('❷', '焼く。'), step('2', '皿に盛る。')] });
  assert.deepEqual(r.steps.map((s) => [s.section, s.label]), [['肉', '①'], ['肉', '②'], [null, '2']]);
});
test('文に混ざった番号と見出しを分け、文の途中の①は分けない', () => {
  const r = mend({ ...base, steps: [step('4', '混ぜる。\n⒌皿に盛る。\n[ソース]'), step('1', '練る。')] });
  assert.deepEqual(r.steps.map((s) => [s.section, s.label, s.text]), [[null, '4', '混ぜる。'], [null, '5', '皿に盛る。'], ['ソース', '1', '練る。']]);
  assert.equal(mend({ ...base, steps: [step('2', '生姜'), step('①', 'で除いた脂を炒める。')] }).steps.length, 1);
});
test('画面に出る文に、投稿の決まり文句や崩れが残っていない', () => {
  for (const r of recipes) assert.doesNotMatch(JSON.stringify([r.intro, r.steps, r.notes]), /Recipe by|いいねと|DMください|ーーー|アルペンザルツ|⒌|、、|をを/, r.title);
});
