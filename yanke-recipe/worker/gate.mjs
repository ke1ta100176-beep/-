// 合言葉の確認だけをする小さな部品。合言葉そのものは Cloudflare の秘密の設定（SITE_PASSCODE）にあり、コードには書かない
export const COOKIE = 'yanke_pass';
export const DAYS = 180;

/** 全角・半角、大文字・小文字、空白の違いは気にしない */
export const normalize = (s) => String(s ?? '').normalize('NFKC').replace(/\s+/g, '').toLowerCase();

const enc = new TextEncoder();
const key = (pass) => crypto.subtle.importKey('raw', enc.encode(normalize(pass)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

/** 通った印。合言葉から作るので、合言葉を変えると以前の印はすべて無効になる */
export async function issue(pass, now = Date.now()) {
  const exp = String(now + DAYS * 864e5);
  return `${exp}.${hex(await crypto.subtle.sign('HMAC', await key(pass), enc.encode(exp)))}`;
}

export async function valid(token, pass, now = Date.now()) {
  const m = /^(\d{1,15})\.([0-9a-f]{64})$/.exec(token ?? '');
  if (!m || Number(m[1]) < now) return false;
  const sig = Uint8Array.from(m[2].match(/../g), (h) => parseInt(h, 16));
  return crypto.subtle.verify('HMAC', await key(pass), sig, enc.encode(m[1]));
}

/** 入力が合言葉と同じか。比べる時間から推測されないよう、署名どうしで比べる */
export async function matches(input, pass) {
  const k = await key(pass);
  const given = normalize(input);
  if (!given) return false;
  const sig = await crypto.subtle.sign('HMAC', k, enc.encode(normalize(pass)));
  return crypto.subtle.verify('HMAC', k, sig, enc.encode(given));
}

export function readCookie(header) {
  for (const part of (header ?? '').split(';')) {
    const [name, value] = part.trim().split('=');
    if (name === COOKIE) return value;
  }
}
