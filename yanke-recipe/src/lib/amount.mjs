// 分量の倍率計算。数値として読めた分量（parts）だけを計算し、ほかは書かれているまま返す。

const FRACTIONS = [[1 / 8, '1/8'], [1 / 6, '1/6'], [1 / 4, '1/4'], [1 / 3, '1/3'], [1 / 2, '1/2'], [2 / 3, '2/3'], [3 / 4, '3/4']];

/** 0.5→1/2、1.5→1と1/2。g や ml など、きりのよい分数にならない数は小数1桁まで */
export function formatNumber(v, decimal = false) {
  const whole = Math.floor(v + 0.005);
  const rest = v - whole;
  if (Math.abs(rest) < 0.005) return String(whole);
  const f = decimal ? undefined : FRACTIONS.find(([n]) => Math.abs(rest - n) < 0.005);
  if (f) return whole ? `${whole}と${f[1]}` : f[1];
  return String(Math.round(v * 10) / 10);
}

/** @returns {string} */
export function scaleAmount(amount, parts, k) {
  if (k === 1 || !parts) return amount ?? '';
  const decimal = /^(g|kg|ml|cc|l)/i.test(parts.after);
  const n = (v) => formatNumber(v * k, decimal);
  return parts.before + n(parts.value) + (parts.value_to ? `〜${n(parts.value_to)}` : '') + parts.after;
}

/** 「2〜3人前」→「4〜6人前（2倍）」。人数や個数だけの書き方でなければ、数字は変えずに倍率を添える */
export function scaleServings(servings, k) {
  if (k === 1) return servings ?? '';
  const m = (servings ?? '').match(/^(約)?(\d+)(?:〜(\d+))?((?:人|個|枚|本|台)[^\d]*)$/);
  if (!m) return servings ? `${servings}の${k}倍` : `${k}倍`;
  return `${m[1] ?? ''}${m[2] * k}${m[3] ? `〜${m[3] * k}` : ''}${m[4]}（${k}倍）`;
}
