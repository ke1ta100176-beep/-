import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkFor, readCookie, tokenFor, valid } from './gate.mjs';

const make = async (pass, salt = 's') => {
  const conf = { salt, iterations: 10 };
  return { ...conf, check: await checkFor(await tokenFor(pass, conf)) };
};

test('かなの種類、全角や大文字、空白の違いは通し、違う言葉と空欄は通さない', async () => {
  const conf = await make('test-12');
  for (const ok of ['test-12', ' ＴＥＳＴ－１２ ']) assert.ok(await valid(await tokenFor(ok, conf), conf), ok);
  const kana = await make('ごはん');
  for (const ok of ['ごはん', 'ゴハン', 'ｺﾞﾊﾝ', 'ごはん　', 'ごはん'.normalize('NFD')]) assert.ok(await valid(await tokenFor(ok, kana), kana), ok);
  for (const bad of ['test-13', '', '　', null, undefined]) assert.equal(await valid(await tokenFor(bad, conf), conf), false);
});

test('合言葉を変えると以前の印は無効。公開される確認用の値を印として使うこともできない', async () => {
  const old = await make('old'), now = await make('new', 't');
  assert.equal(await valid(await tokenFor('old', old), now), false);
  assert.equal(await valid(now.check, now), false);
  for (const bad of [undefined, '', 'x']) assert.equal(await valid(bad, now), false);
});

test('ほかのクッキーが混ざっていても読める', () => {
  assert.equal(readCookie('a=1; yanke_pass=9ab; b=2'), '9ab');
  assert.equal(readCookie(null), undefined);
});
