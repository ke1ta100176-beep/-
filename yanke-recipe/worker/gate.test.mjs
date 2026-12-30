import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAYS, issue, matches, readCookie, valid } from './gate.mjs';

test('全角や大文字、空白の違いは通し、違う言葉と空欄は通さない', async () => {
  assert.ok(await matches(' ＴＥＳＴ－１２ ', 'test-12'));
  for (const bad of ['test-13', '', '　', null, undefined]) assert.equal(await matches(bad, 'test-12'), false);
});

test('通った印は、期限切れ・書き換え・合言葉の変更で無効になる', async () => {
  const token = await issue('old', 0);
  assert.ok(await valid(token, 'old', 1));
  assert.equal(await valid(token, 'new', 1), false);
  assert.equal(await valid(token, 'old', DAYS * 864e5 + 1), false);
  assert.equal(await valid(token.replace(/^\d+/, '9999999999999'), 'old', 1), false);
  for (const bad of [undefined, '', 'x', '1.zz']) assert.equal(await valid(bad, 'old', 0), false);
});

test('ほかのクッキーが混ざっていても読める', () => {
  assert.equal(readCookie('a=1; yanke_pass=9.ab; b=2'), '9.ab');
  assert.equal(readCookie(null), undefined);
});
