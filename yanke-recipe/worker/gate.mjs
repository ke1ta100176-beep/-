// 合言葉の確認だけをする小さな部品。
// 合言葉そのものはどこにも書かない。passcode.json にあるのは、合っているかを確かめるための値だけ。
// ただし短い言葉は総当たりで見つけられるので、リポジトリは非公開にしておく
export const COOKIE = 'yanke_pass';
export const DAYS = 180;

/** ひらがな・カタカナ、全角・半角、大文字・小文字、空白の違いは気にしない */
export const normalize = (s) => String(s ?? '').normalize('NFKC').replace(/\s+/g, '').toLowerCase()
  .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

/** 合言葉から作る「通った印」。クッキーに入れる。合言葉を変えると、以前の印は無効になる */
export async function tokenFor(input, { salt, iterations }) {
  const key = await crypto.subtle.importKey('raw', enc.encode(normalize(input)), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations }, key, 256));
}

export const checkFor = async (token) => hex(await crypto.subtle.digest('SHA-256', enc.encode(token)));

export const valid = async (token, { check }) => /^[0-9a-f]{64}$/.test(token ?? '') && (await checkFor(token)) === check;

export function readCookie(header) {
  for (const part of (header ?? '').split(';')) {
    const [name, value] = part.trim().split('=');
    if (name === COOKIE) return value;
  }
}
