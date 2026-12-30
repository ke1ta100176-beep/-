{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const KEY = "recipe-search";

  // ---- 検索: 表記ゆれ（漢字・ひらがな・カタカナ）をそろえてから比べる ----
  const SAME = [
    [/鶏がら|とりがら/g, "がら"], [/玉ねぎ|玉葱|たまねぎ/g, "[玉]"], [/牛乳/g, "ぎゅうにゅう"], [/葱/g, "ねぎ"],
    [/鶏|鳥/g, "とり"], [/豚/g, "ぶた"], [/牛/g, "ぎゅう"], [/肉/g, "にく"], [/卵|玉子/g, "たまご"], [/鮭|しゃけ/g, "さけ"],
    [/茄子/g, "なす"], [/生姜/g, "しょうが"], [/味噌/g, "みそ"], [/醤油/g, "しょうゆ"], [/豆腐/g, "とうふ"], [/南瓜/g, "かぼちゃ"],
    [/人参/g, "にんじん"], [/大根/g, "だいこん"], [/胡麻/g, "ごま"], [/ご飯|御飯/g, "ごはん"], [/親子/g, "おやこ"], [/丼/g, "どん"]
  ];
  const norm = s => SAME.reduce((t, [a, b]) => t.replace(a, b),
    s.normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)));
  const words = q => norm(q).split(/[\s、,]+/).filter(Boolean).map(w => w.replace(/^(とり|ぶた|ぎゅう)にく$/, "$1"));
  const index = new Map(RECIPES.map(r => [r, norm([r.title, r.category, ...r.tags, ...r.ingredients.map(i => i[0]), ...r.seasonings.map(i => i[0])].join("|"))]));

  const CATS = ["すべて", ...new Set(RECIPES.map(r => r.category))];
  const TAGS = ["15分以内", ...new Set(RECIPES.flatMap(r => r.tags))];
  const fresh = () => ({ q: "", cat: "すべて", tags: [], sort: "new" });
  let S = fresh();
  try { S = { ...S, ...JSON.parse(sessionStorage.getItem(KEY)) }; } catch { }
  S.tags = S.tags.filter(t => TAGS.includes(t));
  if (!CATS.includes(S.cat)) S.cat = "すべて";

  const find = () => {
    const ws = words(S.q);
    return RECIPES.filter(r => ws.every(w => index.get(r).includes(w))
      && (S.cat === "すべて" || r.category === S.cat)
      && S.tags.every(t => t === "15分以内" ? r.minutes <= 15 : r.tags.includes(t))
    ).sort((a, b) => (S.sort === "time" ? a.minutes - b.minutes : S.sort === "pick" ? b.pick - a.pick : 0) || b.date.localeCompare(a.date));
  };

  // ---- 表示 ----
  const pic = r => r.photo ? `<img src="${esc(r.photo)}" alt="${esc(r.title)}">` : ART.card(r.art);
  const card = r => `<li><a class="card" href="#${esc(r.id)}"><div class="pic">${pic(r)}<span class="time">${esc(r.minutes)}分</span></div><h3>${esc(r.title)}</h3><p>${[r.category, ...r.tags].map(esc).join("・")}</p></a></li>`;
  const btn = (type, v, on) => `<button type="button" data-${type}="${esc(v)}" aria-pressed="${on}">${esc(v)}</button>`;

  const draw = () => {
    const list = find(), active = S.q.trim() || S.cat !== "すべて" || S.tags.length;
    $("cats").innerHTML = CATS.map(c => btn("cat", c, c === S.cat)).join("");
    $("tags").innerHTML = TAGS.map(t => btn("tag", t, S.tags.includes(t))).join("");
    $("sort").value = S.sort;
    $("grid").innerHTML = list.map(card).join("");
    $("count").textContent = `${active ? "条件に合うレシピ" : "すべてのレシピ"} ${list.length}件`;
    $("hit").textContent = S.q.trim() ? (list.length ? `${list.length}件見つかりました` : "見つかりませんでした") : "スペースで区切ると、食材を組み合わせて探せます";
    $("clear").hidden = !active;
    $("none").hidden = list.length > 0;
    try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch { }
  };

  const rows = a => a.map(([n, q]) => `<li><span>${esc(n)}</span><span>${esc(q)}</span></li>`).join("");
  const page = r => {
    const near = RECIPES.filter(x => x !== r).map(x => [x, (x.category === r.category) * 2 + x.tags.filter(t => r.tags.includes(t)).length]).sort((a, b) => b[1] - a[1]).slice(0, 4);
    $("recipe").innerHTML = `
      <div class="band"><a class="back" href="#list">レシピ一覧へ戻る</a>
        <div class="top"><div class="pic">${pic(r)}</div>
          <div><h1 tabindex="-1">${esc(r.title)}</h1><p>${esc(r.lead)}</p>
            <dl><div><dt>調理時間</dt><dd>${esc(r.minutes)}分</dd></div><div><dt>分量</dt><dd>${esc(r.servings)}</dd></div><div><dt>種類</dt><dd>${esc(r.category)}</dd></div></dl>
            <div class="chips">${r.tags.map(t => `<button type="button" data-only="${esc(t)}">${esc(t)}</button>`).join("")}</div>
            <a class="insta" href="${/^https:\/\//.test(r.instagram) ? esc(r.instagram) : "#"}" target="_blank" rel="noopener">インスタで動画を見る</a></div></div>
        <div class="cook"><section><h2>材料（${esc(r.servings)}）</h2><ul>${rows(r.ingredients)}</ul><h3>調味料</h3><ul>${rows(r.seasonings)}</ul></section>
          <section><h2>作り方</h2><ol>${r.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol><p class="point"><b>ポイント</b>${esc(r.point)}</p></section></div></div>
      <div class="band near"><h2>こちらもどうぞ</h2><ul class="grid">${near.map(n => card(n[0])).join("")}</ul></div>`;
  };

  const SITE = document.title;
  let homeY = 0, shown = "";
  const route = () => {
    const h = location.hash.slice(1), r = RECIPES.find(x => x.id === h);
    if (r) {
      page(r); $("home").hidden = true; $("recipe").hidden = false;
      document.title = `${r.title}｜${SITE}`; scrollTo(0, 0);
      $("recipe").querySelector("h1").focus({ preventScroll: true });
    } else {
      $("home").hidden = false; $("recipe").hidden = true; $("recipe").innerHTML = ""; document.title = SITE;
      if (h === "list" && shown && homeY) scrollTo(0, homeY);
      else if (h === "list") $("list").scrollIntoView();
      else scrollTo(0, 0);
    }
    shown = r ? r.id : "";
  };
  const toList = () => $("list").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });

  // ---- 操作 ----
  $("q").addEventListener("input", e => { S.q = e.target.value; draw(); });
  $("search").addEventListener("submit", e => { e.preventDefault(); $("q").blur(); toList(); });
  $("sort").addEventListener("change", e => { S.sort = e.target.value; draw(); });
  const reset = () => { S = { ...fresh(), sort: S.sort }; $("q").value = ""; draw(); };
  $("clear").addEventListener("click", reset);
  $("none").querySelector("button").addEventListener("click", reset);
  document.addEventListener("click", e => {
    const link = e.target.closest("a.card");
    if (link && !$("home").hidden) homeY = scrollY;
    const b = e.target.closest("button");
    if (!b) return;
    const { cat, tag, word, only } = b.dataset;
    if (cat) S.cat = cat;
    else if (tag) S.tags = S.tags.includes(tag) ? S.tags.filter(t => t !== tag) : [...S.tags, tag];
    else if (word) { S.q = $("q").value = word; draw(); return toList(); }
    else if (only) { reset(); S.tags = [only]; draw(); homeY = 0; location.hash = "list"; return; }
    else return;
    draw();
    document.querySelector(cat ? `[data-cat="${CSS.escape(cat)}"]` : `[data-tag="${CSS.escape(tag)}"]`)?.focus({ preventScroll: true });
  });
  addEventListener("hashchange", route);

  $("table").innerHTML = ART.table();
  $("q").value = S.q;
  history.scrollRestoration = "manual";
  draw(); route();
}
