// 見つからないURLを、いちばん近いページへ案内する。
// LINEなどでは、URLのすぐ後ろに書いた文字（「合言葉：」や「。」）までリンクに入ってしまうことがある
export function candidates(pathname) {
  let path = pathname;
  try { path = decodeURIComponent(pathname); } catch { /* 途中で切れた%はそのまま扱う */ }
  const clean = path.normalize('NFKC').match(/^[\w\-/]*/)[0].replace(/\/{2,}/g, '/');
  return [...new Set([clean, clean.startsWith('/recipes/') ? '/recipes/' : '/', '/'])]
    .filter((p) => p.startsWith('/') && p !== pathname);
}

/** 写真や検索データではなく、ページを開こうとしたURLか */
export const isPage = (pathname) => !/\.(?!html$)[a-z0-9]{2,11}$/i.test(pathname);
