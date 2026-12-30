// 各工程で使う材料を、作り方の文章から拾う。調理モードで手順の下に出す。
// 確実なものだけを出す。同じ名前の材料が2つある、何度も使う調味料で分け方が書かれていない、などは出さない。
import { fold } from './search.mjs';

// 量を何回かに分けて使うことが多いもの。2つ以上の工程に出てくるときは、どこで何gかわからないので出さない
const SPLIT = /塩|こしょう|胡椒|おいる|油|ばたー|砂糖|ぐらにゅー糖|水|牛乳|くりーむ|小麦粉|薄力粉|片栗粉|わいん|にんにく|ぶいよん|醤油|はちみつ|はーぶ|ぱせり/;
const CUT = /(みじん切り|千切り|薄切り|輪切り|角切り|ざく切り|すらいす|刻み|すりおろし|すりおろした|の千切り|の輪切り|の薄切り|のみじん切り)$/;

const base = (name) => fold(name.replace(/[（(].*$/, '').replace(/[0-9０-９.％%]+$/, '')).replace(CUT, '');
/** 文章では省かれやすい言葉を除いた呼び名（無塩バター→バター） */
const short = (n) => n.replace(/^(無塩|有塩|冷凍|生食用|刺身用|加熱用|お好みの|種無し|真)/, '');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** 短い名前（塩、水など）は「塩こしょう」「水気」と取り違えないよう、前後の文字も見る */
const pattern = (n) => n.length > 1
  ? new RegExp(esc(n) + (/^(塩|白|黒)?(こしょう|胡椒)$/.test(n) ? '' : '(?!どれっしんぐ|そーす|ぴゅーれ|ばたー|おいる|じゅれ|むーす|まよ|さるさ|ぺーすと)'), 'g')
  : new RegExp(`(?<![一-龠々ー])${esc(n)}(?=[をとにがは。(]|で|少々|適量|ひとつまみ|$)`, 'g');

/**
 * @param groups 材料のグループ
 * @param steps 工程（section と text を持つ）
 * @returns 工程ごとの、材料の位置 [グループ番号, 材料番号] の配列
 */
export function stepItems(groups, steps) {
  const items = groups.flatMap((g, gi) => g.items.flatMap((it, ii) => ('name' in it ? [{ gi, ii, n: base(it.name), group: fold(g.name ?? '') }] : [])));
  const names = [...new Set(items.map((i) => i.n))].filter(Boolean).sort((a, b) => b.length - a.length);
  const groupNames = groups.map((g) => fold(g.name ?? ''));

  const found = steps.map((s) => {
    const section = fold(s.section ?? '');
    let t = s.text.split('\n').map(fold).join('。');
    const whole = new Set();
    // 「柚子ドレッシングの材料」「(A)」のように、グループをまとめて指しているとき
    groupNames.forEach((g, gi) => {
      if (!g || groupNames.indexOf(g) !== groupNames.lastIndexOf(g)) return;
      const letter = /^[(【［[]?([a-z])[)】\]］]?$/.exec(g)?.[1];
      const hit = letter ? new RegExp(`[(【\\[]${letter}[)】\\]]`).test(t) : t.includes(`${g}の材料`) || t.includes(`[${g}]の材料`)
        || section === g && /^(すべての|全ての)?材料を|。(すべての|全ての)?材料を|に材料を/.test(t);
      if (hit) whole.add(gi);
    });
    const hits = new Set();
    for (const n of names) {
      for (const w of new Set([n, short(n)])) {
        if (w && pattern(w).test(t)) { hits.add(n); t = t.replace(pattern(w), '◇'); }
      }
    }
    return { section, whole, hits };
  });

  const uses = new Map();
  found.forEach((f) => f.hits.forEach((n) => uses.set(n, (uses.get(n) ?? 0) + 1)));
  const shown = new Set();
  return found.map((f) => {
    const out = [];
    const add = (i) => { const k = `${i.gi}-${i.ii}`; if (!shown.has(k)) { shown.add(k); out.push([i.gi, i.ii]); } };
    // グループをまとめて指していても、別の工程で名前が出る飾りなどは、そちらで出す
    const later = (i) => !SPLIT.test(i.n) && items.filter((x) => x.n === i.n).length === 1 && !f.hits.has(i.n) && uses.has(i.n);
    items.filter((i) => f.whole.has(i.gi) && !later(i)).forEach(add);
    for (const n of f.hits) {
      const same = items.filter((i) => i.n === n);
      const here = same.filter((i) => i.group && i.group === f.section);
      const pick = same.length === 1 ? same[0] : here.length === 1 ? here[0] : null;
      if (!pick || (SPLIT.test(n) && uses.get(n) > 1 && !(here.length === 1 && found.filter((x) => x.section === f.section && x.hits.has(n)).length === 1))) continue;
      add(pick); // 主な材料は、最初に出てくる工程だけに出す
    }
    return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  });
}
