import test from 'node:test';
import assert from 'node:assert/strict';
import { reflow } from './reflow.mjs';

test('文の途中の改行をつなぎ、文の終わりで改行する', () => {
  assert.equal(reflow('ブリを薄めにスライスして\nバットに並べる。\nオリーブオイル、塩、柚子の皮を散らし\n密着ラップをする。'),
    'ブリを薄めにスライスして、バットに並べる。\nオリーブオイル、塩、柚子の皮を散らし、密着ラップをする。');
  assert.equal(reflow('チキンブイヨン、ケッパー\nアンチョビ\nレバーを加えて\n弱火で煮込む。'), 'チキンブイヨン、ケッパー、アンチョビ、レバーを加えて、弱火で煮込む。');
  assert.equal(reflow('中央に❷の\nかぶを盛る。塩をふる。'), '中央に❷のかぶを盛る。\n塩をふる。');
  assert.equal(reflow('皮を剥く\n種を取る'), '皮を剥く\n種を取る');
});
