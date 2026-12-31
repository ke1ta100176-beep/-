// 検索の共通処理。ビルド時（索引づくり）とブラウザ（検索）の両方で使う。

/** 全角半角・大文字小文字・カタカナひらがなをそろえる */
export function fold(s) {
  return (s ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s・、,]/g, '');
}

// 分類の名前と、その言いかえ。「サラダ」のように分類の一部だけに当たる言葉は、料理名で探すほうが正確なので入れない
const WORDS = {
  '前菜・サラダ': ['前菜', 'オードブル'],
  'カルパッチョ・たたき': [], 'マリネ・ミキュイ': [], 'タルタル': [], 'サラダ・カプレーゼ': [], 'タルティーヌ・カナッペ': [], 'テリーヌ・パテ・リエット': [],
  'ムース・ジュレ・ディップ': [], '春巻き・フリット': ['揚げ物', '揚げもの', 'フライ'], 'コンフィ・アヒージョ': [], 'パイ・キッシュ': ['パイ'],
  'スープ': ['スープ', 'スープ料理'],
  '魚のメイン': ['魚のメイン', '魚料理', 'メイン', 'メイン料理'],
  '肉のメイン': ['肉のメイン', '肉料理', 'メイン', 'メイン料理'],
  'パスタ・ごはん': ['ごはん', 'ご飯', 'ごはんもの'],
  'パン・サンド': ['サンド', 'サンドイッチ'],
  '野菜のおかず・付け合わせ': ['野菜のおかず', '野菜料理', '付け合わせ', '副菜'],
  'ドレッシング・ソース': ['ドレッシング', 'ソース'],
  'デザート・ドリンク': ['デザート', 'スイーツ', 'お菓子', 'おやつ', 'ドリンク', '飲み物'],
  'おもてなし': ['おもてなし', 'ホームパーティー', 'パーティー'],
  'お酒に合う': ['お酒に合う', 'お酒', 'おつまみ', 'つまみ', 'ワインに合う'],
  '記念日・クリスマス': ['記念日', 'クリスマス', '誕生日'],
  'お正月': ['お正月', '正月', 'おせち', '年末年始', '新年'],
  'ハロウィン': ['ハロウィン'],
  '魚介×旬の果物': ['魚介×旬の果物', '魚とフルーツ', '魚と果物'],
};
const categoryWords = new Map();
const addWord = (w, cats) => categoryWords.set(fold(w), [...new Set([...(categoryWords.get(fold(w)) ?? []), ...cats])]);
for (const [cat, words] of Object.entries(WORDS)) [cat, ...words].forEach((w) => addWord(w, [cat]));
for (let m = 1; m <= 12; m++) addWord(`${m}月`, [`m${m}`]);
Object.entries({ 春: [3, 4, 5], 夏: [6, 7, 8], 秋: [9, 10, 11], 冬: [12, 1, 2] }).forEach(([w, ms]) => addWord(w, ms.map((m) => `m${m}`)));

// 「魚」「肉」は、まとめて探せるようにする
const FISH = ['ブリ', 'カツオ', 'アジ', 'サバ', '鮭・サーモン', 'スモークサーモン', 'タイ', 'タラ', '秋刀魚', 'マグロ', 'カンパチ', 'サワラ', '鮎', '鱧', 'うなぎ', 'ホッケ', 'しらす'];
const GROUPS = {
  魚: FISH, お魚: FISH,
  魚介: [...FISH, 'ホタテ', '白子', 'イカ', 'ホタルイカ', 'タコ', 'エビ', '桜エビ', 'カニ', '牡蠣', 'あさり', 'いくら', '数の子'],
  肉: ['牛肉', '豚肉', '鶏肉', '鴨', '馬刺し', '合い挽き肉', 'ローストビーフ'], お肉: ['牛肉', '豚肉', '鶏肉', '鴨', '馬刺し', '合い挽き肉', 'ローストビーフ'],
};

const keysOf = (f, aliases) => GROUPS[f] ?? Object.keys(aliases).filter((k) => fold(k) === f || aliases[k].some((x) => fold(x) === f));
const term = (f, aliases) => ({ f, keys: keysOf(f, aliases), cats: categoryWords.get(f) ?? [] });

/** 入力を語に分け、食材名とわかる語には代表名（帆立→ホタテ）を、分類とわかる語には分類を付ける */
export function parseQuery(q, aliases) {
  return (q ?? '')
    .normalize('NFKC')
    .split(/[\s、,]+/)
    .map((w) => fold(w).replace(/(?<=.)(の)?(れしぴ|料理)$/, (x, _n, _k, at, all) => (categoryWords.has(all) ? x : '')))
    .filter(Boolean)
    .map((f) => term(f, aliases));
}

/** 「ブリみかん」のように続けて打った言葉を、知っている言葉で区切る。区切れないときは null */
function split(f, aliases, vocab) {
  // best[i] = 先頭から i 文字までの、いちばん無理のない区切り方。知らない文字が多いほど点数が悪い
  const best = [{ cost: 0, parts: [] }];
  for (let i = 1; i <= f.length; i++) {
    for (let j = Math.max(0, i - 12); j < i; j++) {
      const w = f.slice(j, i), from = best[j];
      if (!from) continue;
      const known = vocab.has(w), glue = j > 0 && i < f.length && /^[とのや]$/.test(w);
      if (!known && !glue && w.length < 2) continue;
      const cost = from.cost + (known ? 1 : glue ? 0.5 : 1 + w.length * 3);
      if (!best[i] || cost < best[i].cost) best[i] = { cost, parts: glue ? from.parts : [...from.parts, { w, known }] };
    }
  }
  const parts = best[f.length]?.parts ?? [];
  return parts.length > 1 && parts.some((p) => p.known) ? parts.map((p) => term(p.w, aliases)) : null;
}

/**
 * 1語の点数。0は不一致。料理名の一致を、材料や分類の一致より上にする。
 * 食材名とわかる語は代表名だけで比べる（「いか」で「すいか」を出さないため）。
 * @param r {t:料理名, n:写真に入っている料理名, tk:料理名の食材, ik:材料の食材, x:検索用の文, c:分類}
 */
function hit(r, { f, keys, cats }) {
  if (keys.length ? keys.some((k) => r.tk.includes(k)) : fold(r.t).includes(f) && !/^[春夏秋冬]$/.test(f)) return 10;
  if (!keys.length && r.n && fold(r.n).includes(f)) return 9;
  if (cats.length) return cats.some((c) => r.c.includes(c)) ? 1 : 0;
  return (keys.length ? keys.some((k) => r.ik.includes(k)) : r.x.includes(f)) ? 1 : 0;
}
function score(r, terms) {
  let total = 0;
  for (const t of terms) {
    const s = hit(r, t);
    if (!s) return 0;
    total += s;
  }
  return total;
}

/** 入力を、実際に探す語にする。そのままではどの料理にも当たらない語だけを区切る */
function resolve(index, q, aliases) {
  let vocab;
  return parseQuery(q, aliases).flatMap((t) => {
    if (t.keys.length || t.cats.length || index.some((r) => hit(r, t))) return [t];
    vocab ??= new Set([
      ...Object.entries(aliases).flat(2).map(fold).filter((w) => w.length > 1 || /[一-龠]/.test(w)),
      ...categoryWords.keys(), ...Object.keys(GROUPS),
    ]);
    return split(t.f, aliases, vocab) ?? [t];
  });
}

/** 検索・カテゴリ・並び替えをまとめて行う */
export function find(index, { q = '', cat = '', sort = '' }, aliases) {
  const terms = resolve(index, q, aliases);
  const by = {
    popular: (a, b) => b.r.l - a.r.l,
    new: (a, b) => b.r.d.localeCompare(a.r.d),
  };
  return index
    .filter((r) => !cat || r.c.includes(cat))
    .map((r) => ({ r, s: terms.length ? score(r, terms) : 1 }))
    .filter((x) => x.s > 0)
    .sort((a, b) => (sort ? 0 : b.s - a.s) || by[sort || 'popular'](a, b))
    .map((x) => x.r);
}

/** 0品のときに見せる近い料理。一部の言葉に当たるもの、なければ名前の似たものを返す（どちらもなければ空） */
export function near(index, q, aliases, max = 8) {
  const terms = resolve(index, q, aliases);
  const top = (points) => index
    .map((r) => ({ r, s: points(r) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || b.r.l - a.r.l)
    .slice(0, max)
    .map((x) => x.r);
  const partial = top((r) => terms.reduce((n, t) => { const s = hit(r, t); return n + (s ? 100 + s : 0); }, 0));
  if (partial.length) return partial;
  const pairs = (s) => Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2));
  const want = pairs(terms.map((t) => t.f).join(''));
  return top((r) => {
    const have = new Set(pairs(fold(r.t + (r.n ?? ''))));
    const s = want.filter((p) => have.has(p)).length / (want.length || 1);
    return s >= 0.4 ? s : 0;
  });
}
