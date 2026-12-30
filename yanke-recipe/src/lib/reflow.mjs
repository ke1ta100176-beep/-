// 作り方の文章を、画面の幅に合わせて折り返せる形に直す。
// Instagram用に文の途中で入れてあった改行をつなぎ、文の終わりだけで改行する。言葉は変えない（読点だけ補う）。

const JOIN = ''; // そのままつなぐ
/** a行の終わりとb行の始まりの間に入れる文字 */
function glue(a, b) {
  if (/[、,・:：（(「『【\[]$/.test(a) || /^[、。）)」』】\]]/.test(b)) return JOIN;
  if (/^[のをが]/.test(b)) return JOIN;
  if (/[一-龠ァ-ヶー]$/.test(a) && /^[（(][A-Z]/.test(b) || /たら$/.test(a)) return '、';
  if (/(少し|もし|なし|だし|出し汁|まぶし気味)$/.test(a) || /っ.り$/.test(a)) return JOIN;
  // 「焼いて／取り出す」「戻し／お肉の」のような動作の切れ目
  if (/[てしりみきぎせれけげめべえじぜ]$/.test(a) && /[一-龠々ぁ-んァ-ヶー][てしりみきぎせれけげめべえじぜ]$/.test(a)) return '、';
  // 材料の列挙「ケッパー／アンチョビ」。分量や回数のあとは、そのままつなぐ
  if (/[一-龠々ァ-ヶー]$/.test(a) && /^[一-龠ァ-ヶA-Za-z]/.test(b) && !/([0-9０-９半数]|適|少)[^ぁ-んァ-ヶ]{0,3}$|(分|秒|度|回|量|枚|本|個|杯|程|々|状|火|後|前|時|間|晩|色|切|方|側)$/.test(a)) return '、';
  return JOIN;
}

/** 「。」がなくても、そこで文が終わっているか */
const ended = (a, b) => /[。！？!?…↓]$/.test(a) || /^[※→＊・]/.test(b)
  || /(る|ます|です|ました|ok|good|ない|ください|下さい|[剥焼置巻除引抜溶炊拭描開]く|ておく|[ぁ-ん一-龠](?<!ま)す|[包込刻挟]む)$/i.test(a) && !/^(まで|ので|よう|くらい|ぐらい|ほど|と|前|直前|間|こと|時|とき|か|の|（|\()/.test(b);

export function reflow(text) {
  const lines = (text ?? '').split(/[\n\u2028]/).map((l) => l.trim()).filter(Boolean);
  let out = '';
  for (const l of lines) {
    if (!out) out = l;
    else if (ended(out, l)) out += '\n' + l;
    else if (/[）)]$/.test(out) && /^[（(]/.test(l)) out += '\n' + l;
    else out += glue(out, l) + l;
  }
  // 1行に2文以上あるときも、文の終わりで改行する（かっこの中は除く）
  let depth = 0, s = '';
  for (let i = 0; i < out.length; i++) {
    const c = out[i];
    if ('（(「『'.includes(c)) depth++;
    if ('）)」』'.includes(c)) depth = Math.max(0, depth - 1);
    s += c;
    if (c === '。' && depth === 0 && out[i + 1] && !'\n）)」』'.includes(out[i + 1])) s += '\n';
  }
  return s;
}
