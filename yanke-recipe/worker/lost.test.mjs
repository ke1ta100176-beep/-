import test from 'node:test';
import assert from 'node:assert/strict';
import { candidates, isPage } from './lost.mjs';

const first = (path) => candidates(new URL(path, 'https://example.com').pathname)[0];

test('URLの後ろに付いた余分な文字を外す', () => {
  for (const junk of ['合言葉：', '　', '%0A', '。', '」', ')', '%', '（合言葉）']) assert.equal(first(`/${junk}`), '/', junk);
  assert.equal(first('/recipes/123/合言葉'), '/recipes/123/');
  assert.equal(first('/aboutを見てね'), '/about');
});

test('なくなったページは、一覧かホームへ', () => {
  assert.deepEqual(candidates('/recipes/99999/'), ['/recipes/', '/']);
  assert.deepEqual(candidates('/nai/'), ['/']);
  assert.deepEqual(candidates('/'), []); // ホーム自体がなければ、行き来を繰り返さない
});

test('写真や検索データは案内しない', () => {
  assert.equal(isPage('/photos/001.webp'), false);
  assert.equal(isPage('/search.json'), false);
  assert.equal(isPage('/recipes/1/'), true);
});
