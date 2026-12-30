// 合言葉の入力画面。サイト本体のファイルには触れず、これだけで表示できるようにする
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const gatePage = ({ origin, error = '', openchat = '' }) => `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#ffffff">
<title>やんけ RECIPE BOOK</title>
<meta property="og:title" content="やんけ RECIPE BOOK">
<meta property="og:description" content="オープンチャット参加者限定のレシピサイトです。">
<meta property="og:image" content="${esc(origin)}/brand/share.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:32px 24px;background:#fff;color:#22262a;font:16px/1.8 "Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",sans-serif;-webkit-text-size-adjust:100%}
main{width:100%;max-width:360px}
img{display:block;width:100%;max-width:280px;height:auto;margin:0 auto 40px}
h1{margin:0 0 8px;font-size:1.25rem;font-weight:500;text-align:center}
p{margin:0;color:#6a7178;font-size:.9rem}
form{margin:28px 0}
label{display:block;margin-bottom:6px;font-size:.9rem}
input,button{display:block;width:100%;min-height:52px;border-radius:0;font:inherit}
input{padding:0 16px;border:1px solid #22262a;background:#fff;color:inherit;appearance:none}
button{margin-top:14px;border:0;background:#3b5a6e;color:#fff;cursor:pointer}
:focus-visible{outline:2px solid #3b5a6e;outline-offset:2px}
.error{margin:8px 0 0;color:#a5281b}
a{color:inherit}
</style>
</head>
<body>
<main>
<img src="/brand/header-navy.webp" alt="やんけ RECIPE BOOK" width="986" height="200">
<h1>合言葉を入れてください</h1>
<p>オープンチャットに参加している方だけが見られるサイトです。合言葉は、オープンチャットでお知らせしています。</p>
<form method="post">
<label for="pass">合言葉</label>
<input id="pass" name="pass" type="text" required maxlength="100" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"${error ? ' aria-invalid="true" aria-describedby="error" autofocus' : ''}>
${error ? `<p class="error" id="error" role="alert">${esc(error)}</p>` : ''}
<button>レシピを見る</button>
</form>
<p>${openchat
  ? `まだ参加していない方は、<a href="${esc(openchat)}">オープンチャット</a>からどうぞ。`
  : 'まだ参加していない方は、Instagramの <a href="https://www.instagram.com/yanke_recipe/">@yanke_recipe</a> をご覧ください。'}</p>
</main>
</body>
</html>`;
