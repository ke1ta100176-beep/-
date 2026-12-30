import raw from '../../data/recipes.json';

type Item = { note: string } | { name: string; amount: string | null; parts: unknown };
export interface Recipe {
  id: string; photo: string; title: string; titleCheck: boolean; date: string; likes: number; pr: boolean; url: string; intro: string;
  servings: string | null; time: string | null; difficulty: number | null;
  ingredients: { name: string | null; items: Item[] }[];
  steps: { section: string | null; label: string | null; text: string }[];
  notes: string[]; review: string[]; categories: string[];
  search: { title_keys: string[]; ingredient_keys: string[]; text: string };
}
export const recipes = raw as unknown as Recipe[];

export const categories = ['魚介×旬の果物', '前菜', 'メイン（肉・魚）', 'パスタ・主食', '記念日・クリスマス'];

/** ブラウザに渡す検索索引。キーを短くして軽くしている */
export const index = recipes.map((r) => ({
  i: r.id, p: r.photo, t: r.title, d: r.date, l: r.likes, m: r.time ?? '', a: r.pr ? 1 : 0, c: r.categories,
  tk: r.search.title_keys, ik: r.search.ingredient_keys, x: r.search.text,
}));
