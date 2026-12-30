// 検索の共通処理。ビルド時（索引づくり）とブラウザ（検索）の両方で使う。

/** 全角半角・大文字小文字・カタカナひらがなをそろえる */
export function fold(s) {
  return (s ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s・、,]/g, '');
}

/** 入力を語に分け、食材名とわかる語には代表名（帆立→ホタテ）を付ける */
export function parseQuery(q, aliases) {
  return (q ?? '')
    .normalize('NFKC')
    .split(/[\s、,]+/)
    .map((w) => fold(w))
    .filter(Boolean)
    .map((f) => ({
      f,
      keys: Object.keys(aliases).filter((k) => fold(k) === f || aliases[k].some((x) => fold(x) === f)),
    }));
}

/**
 * 1件の点数。0は不一致。料理名の一致を材料の一致より上にする。
 * 食材名とわかる語は代表名だけで比べる（「いか」で「すいか」を出さないため）。
 * @param r {t:料理名, tk:料理名の食材, ik:材料の食材, x:検索用の文}
 */
export function score(r, terms) {
  let total = 0;
  const title = fold(r.t);
  for (const { f, keys } of terms) {
    if (keys.length ? keys.some((k) => r.tk.includes(k)) : title.includes(f)) total += 10;
    else if (keys.length ? keys.some((k) => r.ik.includes(k)) : r.x.includes(f)) total += 1;
    else return 0;
  }
  return total;
}

/** 検索・カテゴリ・並び替えをまとめて行う */
export function find(index, { q = '', cat = '', sort = '' }, aliases) {
  const terms = parseQuery(q, aliases);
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
