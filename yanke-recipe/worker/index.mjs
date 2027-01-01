// すべてのページ・写真・検索データの手前で合言葉を確かめる。
// 例外は wrangler.jsonc の run_worker_first で外した、入力画面に使うロゴやアイコンだけ
import site from '../data/site.json';
import conf from './passcode.json';
import { COOKIE, DAYS, readCookie, tokenFor, valid } from './gate.mjs';
import { gatePage } from './page.mjs';
import { candidates, isPage } from './lost.mjs';

function gate(url, status, error) {
  return new Response(gatePage({ origin: url.origin, error, openchat: site.openchat }), {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex',
      'referrer-policy': 'same-origin',
      'content-security-policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'POST') {
      const { success } = await env.TRIES.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' });
      if (!success) return gate(url, 429, '回数が多すぎます。1分ほど待ってから、もう一度お試しください。');
      const form = await request.formData().catch(() => null);
      const token = await tokenFor(form?.get('pass'), conf);
      if (!(await valid(token, conf))) return gate(url, 403, '合言葉が違うようです。もう一度お試しください。');
      return new Response(null, {
        status: 303,
        headers: {
          location: url.href, // 開こうとしていたページへ戻す
          'set-cookie': `${COOKIE}=${token}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`,
          'cache-control': 'no-store',
        },
      });
    }

    if (!(await valid(readCookie(request.headers.get('cookie')), conf))) {
      // LINEのリンクのプレビューが出るよう、ページは200で返す。写真や検索データは401
      return gate(url, /\.\w+$/.test(url.pathname) ? 401 : 200);
    }

    const asset = await env.ASSETS.fetch(request);
    if (asset.status === 404 && isPage(url.pathname)) {
      for (const path of candidates(url.pathname)) {
        const there = await env.ASSETS.fetch(new Request(new URL(path, url.origin), { headers: request.headers }));
        if (there.status < 400) return new Response(null, { status: 302, headers: { location: path, 'cache-control': 'no-store' } });
      }
    }
    const res = new Response(asset.body, asset);
    // 写真は端末にだけ1週間残し、読み込みの回数を減らす
    res.headers.set('cache-control', /^\/photos\//.test(url.pathname) && asset.ok ? 'private, max-age=604800' : 'private, max-age=0, must-revalidate');
    return res;
  },
};
