// お気に入りは、この端末のブラウザの中だけに保存する（会員登録なし）
const KEY = 'yanke:favorites';

export function favorites(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}

/** 追加・解除して、解除なら false、追加なら true、保存できなければ null */
export function toggleFavorite(id: string): boolean | null {
  const now = favorites();
  const on = !now.includes(id);
  try {
    localStorage.setItem(KEY, JSON.stringify(on ? [id, ...now] : now.filter((x) => x !== id)));
    return on;
  } catch { return null; }
}

/** ハートのボタンを今の状態に合わせる */
export function paintHearts(root: ParentNode = document) {
  const now = favorites();
  root.querySelectorAll<HTMLElement>('[data-fav]').forEach((b) => b.setAttribute('aria-pressed', String(now.includes(b.dataset.fav!))));
}

export function listenHearts(changed: () => void = () => {}) {
  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-fav]');
    if (!b) return;
    const first = favorites().length === 0;
    const on = toggleFavorite(b.dataset.fav!);
    paintHearts();
    if (on === null) toast('このブラウザでは保存できませんでした');
    else if (on && first) {
      toast(/Instagram|FBAN|FBAV|Line\//.test(navigator.userAgent)
        ? 'お気に入りに入れました。アプリの中で開いた画面とSafariやChromeでは、別々に保存されます。続けて使うなら、いつものブラウザで開くのがおすすめです'
        : 'お気に入りに入れました。このブラウザの中に保存されます', 7000);
    } else toast(on ? 'お気に入りに入れました' : 'お気に入りから外しました');
    changed();
  });
  // 詳細ページから「戻る」で復元された画面にも反映する
  addEventListener('pageshow', (e) => { if (e.persisted) { paintHearts(); changed(); } });
  paintHearts();
}

let timer = 0;
export function toast(text: string, ms = 2500) {
  const t = document.getElementById('toast')!;
  t.textContent = text;
  t.classList.add('on');
  clearTimeout(timer);
  timer = window.setTimeout(() => t.classList.remove('on'), ms);
}
