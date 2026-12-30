// 標準入力の合言葉から、確かめるための値だけを worker/passcode.json に書く（合言葉そのものは残さない）
//   printf %s '新しい合言葉' | node scripts/passcode.mjs
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { checkFor, normalize, tokenFor } from '../worker/gate.mjs';

const pass = readFileSync(0, 'utf8');
if (!normalize(pass)) throw new Error('合言葉が空です');
const conf = { salt: randomBytes(16).toString('hex'), iterations: 10000 };
writeFileSync(new URL('../worker/passcode.json', import.meta.url), JSON.stringify({ ...conf, check: await checkFor(await tokenFor(pass, conf)) }, null, 2) + '\n');
