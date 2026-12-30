// 写真が入るまでの仮イラスト（真上から見た料理）。写真に差し替えたら不要です。
const ART = (() => {
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  // 円の中に n 個を散らす
  const scatter = (n, r, seed, f) => {
    const q = rnd(seed); let o = "";
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + q() * .7, d = r * Math.sqrt((i + .5) / n);
      o += `<g transform="translate(${(Math.cos(a) * d).toFixed(1)} ${(Math.sin(a) * d).toFixed(1)}) rotate(${(q() * 360).toFixed(0)})">${f(i, q)}</g>`;
    }
    return o;
  };
  const shade = `<ellipse cx="9" cy="13" rx="126" ry="125" fill="#3a1026" opacity=".2"/>`;
  const plate = (c, rim, inner) => `${shade}<circle r="124" fill="${rim}"/><circle r="119" fill="${c}"/><circle r="90" fill="#000" opacity=".07"/><circle cx="2" cy="3" r="87" fill="${c}"/>${inner}`;
  const bowl = (out, soup, inner) => `${shade}<circle r="122" fill="${out}"/><path d="M-103-42A111 111 0 0 1-42-103" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/><circle r="104" fill="#2b0d1c" opacity=".35"/><circle cx="2" cy="3" r="101" fill="${soup}"/>${inner}`;
  const ring = (c = "#5fa335") => `<circle r="4.6" fill="none" stroke="${c}" stroke-width="3.2"/>`;
  const negi = (n, r, s) => scatter(n, r, s, i => ring(["#5fa335", "#9ccb52", "#3f8429"][i % 3]));
  const goma = (n, r, s) => scatter(n, r, s, () => `<ellipse rx="3.4" ry="1.9" fill="#fff3cf"/>`);
  const piece = (w, h, c, dark, hi) => `<rect x="${-w / 2 + 2}" y="${-h / 2 + 4}" width="${w}" height="${h}" rx="${h / 2.6}" fill="${dark}"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2.6}" fill="${c}"/><path d="M${-w / 2 + 9} ${-h / 2 + 6}H${w / 2 - 14}" stroke="${hi}" stroke-width="3.5" stroke-linecap="round" opacity=".75"/>`;
  const meat = `<path d="M-32-6C-24-24-4-18 8-21S36-10 32 5 12 20-3 16-38 14-32-6Z" fill="#6e2f14" transform="translate(2 4)"/><path d="M-32-6C-24-24-4-18 8-21S36-10 32 5 12 20-3 16-38 14-32-6Z" fill="#b4602c"/><path d="M-22-4C-10-13 4-5 22-9M-18 7C-6 1 8 9 20 4" stroke="#e9b27d" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const egg = (c = "#ffd23e") => `<path d="M-34 2C-38-20-14-28 2-24S38-20 35 2 14 26-6 24-32 20-34 2Z" fill="${c}"/><path d="M-20-6C-10-16 6-14 16-10" stroke="#fff2b0" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const line = (n, r, s, len, w, cs) => scatter(n, r, s, i => `<path d="M${-len / 2} 0Q0 ${i % 2 ? 11 : -11} ${len / 2} 0" fill="none" stroke="${cs[i % cs.length]}" stroke-width="${w}" stroke-linecap="round"/>`);

  const D = {
    negishio: ["#2f7f86", () => plate("#fff", "#dfe9e6",
      [[-44, -34], [4, -44], [48, -26], [-50, 8], [-4, 0], [44, 16], [-28, 44], [20, 46]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${-24 + i * 5})">${piece(62, 34, "#f0c078", "#b87630", "#fff0cd")}</g>`).join("") + negi(46, 62, 7) + `<g transform="translate(72 54) rotate(30)"><path d="M-25 0A25 25 0 0 0 25 0Z" fill="#f6c500"/><path d="M-20 1A20 20 0 0 0 20 1Z" fill="#fff08a"/><path d="M0 1V19M0 1L-13 14M0 1L13 14" stroke="#f6c500" stroke-width="2"/></g>`)],
    tomatoegg: ["#7cc0d8", () => plate("#fff", "#e6eef2",
      scatter(9, 62, 11, () => egg()) + scatter(9, 60, 29, () => `<path d="M-27 0C-22-22 22-22 27 0 14 13-14 13-27 0Z" fill="#a91c12" transform="translate(1 4)"/><path d="M-27 0C-22-22 22-22 27 0 14 13-14 13-27 0Z" fill="#e63c25"/><path d="M-14-1C-8-9 8-9 14-1 7 5-7 5-14-1Z" fill="#ff8a5c"/>`) + scatter(4, 40, 5, () => egg("#ffdc5e")).replace(/<g /g, `<g opacity=".95" `) + negi(16, 60, 3))],
    piman: ["#f2a541", () => bowl("#2c4a7c", "#24603a",
      line(52, 80, 13, 58, 9, ["#3f9a3b", "#6cbd45", "#2c7a34"]) + scatter(18, 68, 23, () => `<path d="M-13-3L-3-9 12-5 9 7-8 8Z" fill="#e8b98c"/><path d="M-8-1L7-1" stroke="#fbe3c8" stroke-width="3"/>`) + goma(34, 80, 31))],
    mabo: ["#f4d9a0", () => bowl("#f7f4ee", "#b32c12",
      scatter(40, 90, 3, i => `<circle r="${5 + i % 4}" fill="${i % 2 ? "#6b2410" : "#8a3416"}"/>`) + scatter(15, 78, 17, () => `<rect x="-14" y="-11" width="30" height="30" rx="5" fill="#7a1c0b"/><rect x="-16" y="-16" width="30" height="30" rx="5" fill="#fff6e4"/><path d="M-10-10H6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`) + scatter(14, 84, 41, () => `<circle r="5" fill="#ff7a2c" opacity=".8"/>`) + negi(26, 82, 9))],
    oyakodon: ["#d9472b", () => bowl("#1f3a63", "#fff8e8",
      scatter(18, 78, 19, i => egg(i % 3 ? "#ffcb2f" : "#fff0b8")) + scatter(9, 66, 37, () => piece(38, 28, "#d9924a", "#9a5a20", "#f7cf98")) + line(12, 74, 43, 40, 5, ["#fbe7b5"]) + `<g transform="translate(6 -4)" fill="#3f8c33"><path d="M0 0C-22-6-28-24-18-32-4-30 2-14 0 0ZM0 0C22-6 28-24 18-32 4-30-2-14 0 0ZM0 0C16 8 14 26 4 32-8 26-8 10 0 0Z"/></g>`)],
    pasta: ["#e2573a", () => plate("#fdfbf5", "#e6e2d6",
      [84, 74, 64, 54, 44, 34, 24, 14].map((r, i) => `<circle r="${r - 4}" cx="${i % 2 * 5 - 2}" cy="${i % 3 * 3 - 3}" fill="${i % 2 ? "#f1cc6a" : "#e5b84c"}" stroke="#fbe49c" stroke-width="3" stroke-dasharray="${40 + i * 9} 14"/>`).join("") + scatter(13, 66, 21, i => `<path d="M-20 4C-22-14-4-20 6-15S24 0 16 11-16 18-20 4Z" fill="${i % 2 ? "#a9d05c" : "#cfe58c"}"/><path d="M-12 4C-4 0 4-2 10-8" stroke="#f1f8d4" stroke-width="3" fill="none"/>`) + scatter(11, 52, 8, () => `<path d="M-11-3L-2-8 11-4 8 6-7 7Z" fill="#dba67c"/>`) + line(24, 30, 15, 26, 3.5, ["#1d2b22"]))],
    salmon: ["#8fb84a", () => plate("#23395c", "#162842",
      `<g transform="rotate(-14)"><path d="M-78-6C-70-40-10-50 50-34 84-24 86 12 60 22 10 38-84 40-78-6Z" fill="#a94322" transform="translate(3 6)"/><path d="M-78-6C-70-40-10-50 50-34 84-24 86 12 60 22 10 38-84 40-78-6Z" fill="#f58a5d"/><path d="M-60 12C-50-8-52-18-44-30M-34 22C-22 0-26-20-18-38M-4 24C6 2 2-22 10-40M28 24C36 6 32-16 38-36" stroke="#ffc3a2" stroke-width="5" fill="none"/><path d="M-52-6C-46-26 0-32 40-22 64-14 60 6 34 10-4 18-54 18-52-6Z" fill="#f6cf7d"/><path d="M-30-4C-14-14 10-16 30-8M-24 6C-8 2 12 2 24 0" stroke="#c98529" stroke-width="5" stroke-linecap="round" fill="none"/></g>` + `<g transform="translate(4 58)">${[-46, -24, -2, 20, 42].map((x, i) => `<path d="M${x} 4l${i * 2 - 4} 20" stroke="#f6ead2" stroke-width="9" stroke-linecap="round"/><ellipse cx="${x}" cy="${i % 2 * 4}" rx="13" ry="10" fill="#a07850"/>`).join("")}</g>` + `<g transform="translate(-6 -10)">${negi(15, 44, 5)}</g>`)],
    nasu: ["#f6c23c", () => bowl("#e9eef0", "#8a4a1c",
      [[-46, -40, -20], [8, -52, 8], [54, -22, 30], [-56, 14, -8], [0, 4, 14], [48, 38, 4], [-14, 54, -16]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-37" y="-15" width="76" height="40" rx="18" fill="#4a2410" opacity=".6"/><rect x="-38" y="-20" width="76" height="40" rx="18" fill="#5b2a80"/><path d="M-22-14L-10 14M-8-16L4 16M6-16L18 14M20-14L28 6" stroke="#caa3d8" stroke-width="3"/><path d="M-24-13H16" stroke="#a878c8" stroke-width="4" stroke-linecap="round"/></g>`).join("") + negi(22, 66, 27) + `<circle cx="4" cy="2" r="15" fill="#f5e08c"/><circle cx="1" cy="-2" r="8" fill="#fff3bd"/>`)],
    tonjiru: ["#3f6f4a", () => bowl("#a11f1f", "#c98d4a",
      scatter(9, 78, 13, () => `<path d="M-22 14A30 30 0 0 1 20 14L0-16Z" fill="#fdf5e2"/>`) + scatter(8, 70, 33, () => `<path d="M-16 11A24 24 0 0 1 16 11L0-14Z" fill="#f0762a"/><path d="M-7 5L0-6" stroke="#ffb27a" stroke-width="3"/>`) + scatter(8, 74, 51, () => `<path d="M-26 0C-14-14 0 8 24-6L26 6C4 18-10 0-24 12Z" fill="#e2a78c"/><path d="M-22 5C-10-6 2 12 23 0" stroke="#fff0e4" stroke-width="4" fill="none"/>`) + scatter(6, 58, 71, () => `<rect x="-11" y="-11" width="22" height="22" rx="3" fill="#fffaf0"/>`) + line(9, 80, 81, 28, 7, ["#7a5432"]) + negi(20, 78, 91))],
    shogayaki: ["#f3b7a4", () => plate("#fff", "#e9e3dc",
      `<g transform="translate(-40 -34)">${line(46, 46, 9, 46, 4, ["#cfe88f", "#a5d060", "#ecf6c8"])}</g><g transform="translate(14 16)">${scatter(11, 58, 27, () => meat)}${line(12, 54, 61, 42, 5, ["#f2cf92", "#dca555"])}${goma(14, 50, 45)}</g>`)],
    kabocha: ["#5a8f7b", () => bowl("#fff", "#f0a020",
      scatter(22, 78, 15, i => `<path d="M-22 5C-24-14-6-22 8-18S26 0 18 13-18 20-22 5Z" fill="#c26a0c" transform="translate(1 4)"/><path d="M-22 5C-24-14-6-22 8-18S26 0 18 13-18 20-22 5Z" fill="${i % 2 ? "#ffb52e" : "#ffc956"}"/>${i % 3 ? "" : `<path d="M-19 11C-10 19 8 20 17 13" stroke="#2f6b35" stroke-width="7" fill="none" stroke-linecap="round"/>`}`) + goma(50, 82, 25))],
    pancake: ["#9ad0c2", () => plate("#fff", "#e3ecea",
      `<circle cx="-14" cy="12" r="66" fill="#8a4b14"/><circle cx="-14" cy="7" r="66" fill="#f3cd86"/><circle cx="-14" cy="5" r="59" fill="#c97f2e"/><circle cx="16" cy="-6" r="66" fill="#8a4b14"/><circle cx="16" cy="-12" r="66" fill="#f8d997"/><circle cx="16" cy="-14" r="59" fill="#d8923d"/><path d="M-20-34C0-54 44-48 52-26S50 14 34 12 24 34 8 26-6 6-16 0-36-18-20-34Z" fill="#ffbf2b" opacity=".85"/><g transform="translate(14 -20) rotate(12)"><rect x="-13" y="-9" width="28" height="24" rx="4" fill="#d9a930"/><rect x="-14" y="-13" width="28" height="24" rx="4" fill="#fff0a3"/></g>` + [[-62, 52], [-34, 70], [-2, 76]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="17" fill="#e6c25a"/><circle r="14" fill="#fff3c4"/><path d="M0-5V5M-4-3L4 3M4-3L-4 3" stroke="#c79b3c" stroke-width="1.6"/></g>`).join(""))]
  };
  const cache = {};
  const dish = k => cache[k] ??= (D[k] || D.negishio)[1]();
  return {
    dish,
    card: k => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="300" fill="${(D[k] || D.negishio)[0]}"/><g transform="translate(200 150) scale(1.08)">${dish(k)}</g></svg>`,
    table: () => `<svg viewBox="0 0 720 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g transform="translate(300 330) scale(1.75)">${dish("negishio")}</g>
      <g transform="translate(600 150) scale(1.12)">${dish("tonjiru")}</g>
      <g transform="translate(585 485) scale(1.02)">${dish("piman")}</g>
      <g transform="translate(95 85) scale(.95)">${dish("nasu")}</g>
    </svg>`
  };
})();
