import raw from '../../data/recipes.json';

type Item = { note: string } | { name: string; amount: string | null; parts: unknown };
export interface Recipe {
  id: string; photo: string; title: string; titleCheck: boolean; date: string; likes: number; pr: boolean; prLabel: boolean; url: string; intro: string;
  servings: string | null; time: string | null; difficulty: number | null;
  ingredients: { name: string | null; items: Item[] }[];
  steps: { section: string | null; label: string | null; text: string }[];
  notes: string[]; review: string[]; types: string[]; occasions: string[]; dressing: boolean; products: string[]; seafoodFruit: boolean; months: number[];
  search: { title_keys: string[]; ingredient_keys: string[]; text: string };
}
export const recipes = raw as unknown as Recipe[];

export const FRUIT = '魚介×旬の果物';
const DRESSING = 'ドレッシング・ソース';

/** 絞り込みに使う分類。旬の月は m1〜m12 */
const tagsOf = (r: Recipe) => [...new Set([
  ...(r.seafoodFruit ? [FRUIT] : []), ...r.types, ...(r.dressing ? [DRESSING] : []), ...r.occasions, ...(r.products.length ? ['アルペンザルツ'] : []), ...r.months.map((m) => `m${m}`),
])];

/** ブラウザに渡す検索索引。キーを短くして軽くしている */
export const index = recipes.map((r) => ({
  i: r.id, p: r.photo, t: r.title, d: r.date, l: r.likes, m: r.time ?? '', a: r.prLabel ? 1 : 0, c: tagsOf(r),
  tk: r.search.title_keys, ik: r.search.ingredient_keys, x: r.search.text,
}));
export type Row = (typeof index)[number];
export const popular = [...index].sort((a, b) => b.l - a.l);
export const inCategory = (c: string) => popular.filter((r) => r.c.includes(c));

// トップの並び。データにない分類は出さず、ここにない分類は後ろに足す
const order = (want: string[], have: string[]) => {
  const all = [...new Set(have)];
  return [...want.filter((x) => all.includes(x)), ...all.filter((x) => !want.includes(x))];
};
export const types = order(
  ['前菜・サラダ', 'スープ', '魚のメイン', '肉のメイン', 'パスタ・ごはん', 'パン・サンド', '野菜のおかず・付け合わせ', DRESSING, 'デザート・ドリンク'],
  recipes.flatMap((r) => r.types),
).filter((t) => t !== FRUIT);
export const occasions = [FRUIT, ...order(['おもてなし', 'お酒に合う', '記念日・クリスマス', 'お正月', 'ハロウィン'], recipes.flatMap((r) => r.occasions))];
export const categories = [...types, ...occasions];

/** その月が旬の料理を、人気順に */
export function season(month: number) {
  const rows = inCategory(`m${month}`);
  return { month, rows };
}
