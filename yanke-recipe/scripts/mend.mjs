// 整形済みデータに残っている、投稿の書き方による乱れを直す。言葉そのものを変えるのは、下の TYPOS と FIXES の誤字だけ
import { reflow } from '../src/lib/reflow.mjs';

const key = (s) => s.normalize('NFKC').replace(/アルペンザルツ/g, '塩').replace(/[\s\u200b]/g, '');
const MARK = /^[＊*※]+\s*/;
const STOP = /^(?:[＊*※・#ー\[【]|[0-9０-９]+\s*[.．]|[①-⑳❶-❿]|Recipe|良いな|最後まで|保存して|質問や)/;

/** 「＊」で始まる補足の2行目からが、直前の作り方に混ざっているのを、原文と照らして補足のほうへ戻す */
function mendNotes(r) {
  const caption = (r.caption_raw ?? '').split(/[\n\u2028]/).map((l) => l.trim());
  const steps = r.steps.map((s) => ({ ...s, text: s.text.split('\n') }));
  const cooking_notes = r.cooking_notes.map((note) => {
    const at = caption.findIndex((l) => MARK.test(l) && key(l.replace(MARK, '')) === key(note));
    if (at < 0) return note;
    const rest = [];
    for (let i = at + 1; caption[i] && !STOP.test(caption[i]); i++) {
      // 作り方に混ざっている行だけを動かす。見つからなければ、そこで補足は終わりとみなす
      const s = steps.findLast((x) => x.text.some((l) => key(l) === key(caption[i])));
      if (!s) break;
      rest.push(...s.text.splice(s.text.findIndex((l) => key(l) === key(caption[i])), 1));
    }
    return [note, ...rest].join('\n');
  });
  return { ...r, cooking_notes, steps: steps.map((s) => ({ ...s, text: s.text.join('\n') })).filter((s) => s.text.trim()) };
}

// 誤字。左が投稿の表記
const TYPOS = [
  ['塩と呼称', '塩と胡椒'], ['過熱', '加熱'], ['予熱で火入れ', '余熱で火入れ'], ['予熱で溶かす', '余熱で溶かす'], ['予熱でも', '余熱でも'],
  ['をを', 'を'], ['しょうがはは', 'しょうがは'], ['②のの', '②の'], ['冷凍庫て', '冷凍庫で'], ['豪快に守り', '豪快に盛り'], ['外側の歯', '外側の葉'],
  ['焼く容量で', '焼く要領で'], ['時間どうり', '時間どおり'], ['溶けたしまう', '溶けてしまう'], ['メルば', 'メルバ'], ['ボイルしする', 'ボイルする'],
  ['、、', '、'],   ['裏漉しする.', '裏漉しする。'], ['静かにまぜる、', '静かにまぜる'], ['Recipe by @yanke_recipe', ''],
];
// 1件ずつ直すもの。[投稿の表記, 直した表記]
const FIXES = {
  '18037901521758711': [['このレシピが気に入ったら、いいねとフォローをお願いします！', ''], ['保存しておくと後から見返せて便利ですよ👍', ''], ['質問や気になるところがあれば何でもDMください！', '']],
  '18003924629378096': [['[トマトソース]の作り方は今回は割愛します\n知りたい方は文章で送るのでDMください', '[トマトソース]の作り方は省いています']],
  '18032502983012963': [['\n他にもおすすめあればコメントで教えてください！', '']],
  '18107110300724440': [['過去動画をご覧下さい', 'Instagramの過去の動画をご覧ください']],
  '17952784676893765': [['過去動画をご参照ください', 'Instagramの過去の動画をご参照ください']],
  '18363684997199157': [['\n作り方', '']],
  '17929030580782029': [['ーーー\n', '']],
  '17971973579910474': [['いちじく\nインゲン', 'いちじく、インゲン']],
};
// 加熱の注意。公的な目安（食肉の中心部を75℃で1分、または63℃で30分など同等の加熱。子ども、高齢者などは生肉を避ける）に合わせて足した文で、投稿にはない
const WARM = '中心まで火が通っているか、温度計で確かめてください。目安は、中心が63℃になってから30分、75℃なら1分です。';
const RARE = '肉の中まで火を通さない料理です。小さなお子さま、ご高齢の方、妊娠中の方は控えてください。';
const SAFETY = {
  '17878356765455485': WARM, '18445054480113892': WARM, '17869215510495961': WARM, '18104648059596656': WARM, '17854707516442458': WARM,
  '17892236436138137': WARM, '18148626106329019': WARM, '18348543214116079': WARM, '18067505839940260': WARM,
  '17868926682542681': RARE, '18047176193452765': RARE, '18037829507535882': RARE, '18013044719742077': RARE, '18110225950412101': RARE, '17851432515308063': RARE,
};
const tidy = (id, s) => [...(FIXES[id] ?? []), ...TYPOS].reduce((t, [a, b]) => t.replaceAll(a, b), s.replace(/\u00a0/g, ' ')).trim();

const HEAD = /^(?:[❶-❿①-⑳]\s*\.?\s*)?[*＊]?\[([^\]]+)\](?:を作る)?$/; // [ソース]、❷.[ソース]を作る
const NUM = /^[0-9]+$/, CIRCLE = /^[①-⑳❶-❿]$/;
const white = (c) => (c >= '❶' && c <= '❿' ? String.fromCharCode(c.charCodeAt(0) - 0x2776 + 0x2460) : c);

/** 番号や見出しが作り方の文に混ざっているのを、番号と見出しに分ける */
function mendSteps(r) {
  const out = [];
  let head = null, under = null; // 文の中から見つけた見出しと、それがあった工程の見出し
  for (const s of r.steps) {
    // 文の途中の「①で取り除いた」を、番号と取り違えて分けたもの
    const last = out.at(-1);
    if (s.label === '①' && last && NUM.test(last.label) && (/^で/.test(s.text) || /(要領|容量)で$/.test(last.text))) {
      last.text += `\n${s.label}${s.text}`;
      continue;
    }
    if (head && s.section !== under) head = null;
    let cur = { ...s, section: head ?? s.section, text: '' };
    const lines = s.text.split('\n');
    lines.forEach((l, n) => {
      const h = n > 0 && n === lines.length - 1 && l.match(HEAD);
      const five = n > 0 && l.match(/^([⒈-⒐])\s*(.+)$/), next = n > 0 && l.match(/^([❶-❿])\s+(.+)$/);
      if (h) { head = h[1]; under = s.section; return; }
      if (five || next) {
        if (cur.text) out.push(cur);
        cur = { ...cur, label: five ? String(five[1].charCodeAt(0) - 0x2487) : next[1], text: (five ?? next)[2] };
      } else cur.text += (cur.text ? '\n' : '') + l;
    });
    out.push(cur);
  }
  // 「2 [タコスミート]を作る」のように見出しだけの工程は、続く①②…の見出しにする
  const steps = [];
  head = null;
  out.forEach((s, n) => {
    const next = out[n + 1], one = !s.text.includes('\n') && !/。/.test(s.text) && s.text.length <= 24;
    const sub = NUM.test(s.label) ? next?.label === '①' : CIRCLE.test(s.label) && next?.label === '1';
    if (!s.section && one && sub) { head = s.text.match(HEAD)?.[1] ?? s.text.replace(/^[*＊]/, ''); return; }
    if (head && (s.section || NUM.test(s.label) && CIRCLE.test(steps.at(-1)?.label ?? '①') && steps.at(-1)?.section === head)) head = null;
    steps.push(head ? { ...s, section: head } : s);
  });
  // ①❷③❹のように白と黒が交ざった番号は、白にそろえる
  steps.forEach((s, n) => {
    const near = [steps[n - 1], steps[n + 1]].filter((x) => x && x.section === s.section);
    if (near.some((x) => /[①-⑳]/.test(x.label ?? ''))) s.label = white(s.label ?? '');
  });
  return { ...r, steps };
}

export function mend(r) {
  const m = mendSteps(mendNotes(r));
  return {
    ...m,
    steps: m.steps.map((s) => ({ ...s, text: reflow(tidy(r.id, s.text)) })).filter((s) => s.text),
    cooking_notes: [...m.cooking_notes.map((n) => reflow(tidy(r.id, n))), SAFETY[r.id]].filter(Boolean),
    // 「100〜300」のように単位が抜けた肉の重さ
    ingredient_groups: m.ingredient_groups.map((g) => ({ ...g, items: g.items.map((i) => (i.amount === '100〜300' ? { ...i, amount: '100〜300g' } : i)) })),
  };
}
