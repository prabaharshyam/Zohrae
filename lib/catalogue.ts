import { copy } from "@/copy/en";
import type { Collection, ImageAsset, Product, ProductType } from "@/lib/commerce/types";

/**
 * The four ways into the shop. A product joins its category by its Shopify
 * product type alone, so every new product finds its place with no code change.
 * A category with no products is hidden everywhere until its first piece arrives.
 */
const TYPES = {
  lamps: ["Lamp"],
  "vases-planters": ["Vase", "Planter", "Decor"],
  "art-frames": ["Art Frame"],
  "gifts-wedding": ["Custom Gift", "Wedding"],
} as const satisfies Record<keyof typeof copy.categories, readonly ProductType[]>;

export const CATEGORIES = (Object.keys(TYPES) as (keyof typeof TYPES)[]).map((slug) => ({
  slug,
  types: TYPES[slug] as readonly ProductType[],
  ...copy.categories[slug],
}));

export type Category = (typeof CATEGORIES)[number];
export type CategorySlug = Category["slug"];

export const categoryOf = (p: Product): Category | undefined => CATEGORIES.find((c) => c.types.includes(p.type));

export const inCategory = (products: Product[], slug: CategorySlug) =>
  products.filter((p) => categoryOf(p)?.slug === slug);

/** A small summary for menus and tiles: only categories that have products, with a cover photo. */
export type CategorySummary = { slug: CategorySlug; title: string; eyebrow: string; count: number; cover?: ImageAsset };

export function summarise(products: Product[]): CategorySummary[] {
  return CATEGORIES.flatMap((c) => {
    const items = inCategory(products, c.slug);
    if (!items.length) return [];
    const first = items.find((p) => p.tags.includes("signature")) ?? items[0];
    const cover = first.imageOff ?? first.images[0];
    return [{ slug: c.slug, title: c.title, eyebrow: c.eyebrow, count: items.length, cover }];
  });
}

/** Collections in a fixed, considered order (Shopify returns them alphabetically). Unknown ones go last. */
const ORDER = [
  "lumiere",
  "vases-vessels",
  "planters",
  "art-frames",
  "objets",
  "personalised-gifts",
  "wedding-atelier",
  "limited-editions",
];

/** Visible collections that hold at least one product, in menu order. */
export function liveCollections(collections: Collection[], products: Product[]) {
  const used = new Set(products.flatMap((p) => p.collections));
  const rank = (h: string) => (ORDER.includes(h) ? ORDER.indexOf(h) : ORDER.length);
  return collections.filter((c) => !c.hidden && used.has(c.handle)).sort((a, b) => rank(a.handle) - rank(b.handle));
}

/**
 * "New in": pieces tagged `new` first, then the most recently added. When dates
 * are unknown (sample data), the categories take turns so every kind shows.
 */
export function newIn(products: Product[], limit = 8) {
  const tagged = products.filter((p) => p.tags.includes("new"));
  const rest = products.filter((p) => !p.tags.includes("new"));
  let ordered: Product[];
  if (rest.some((p) => p.createdAt)) {
    ordered = [...rest].sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  } else {
    const lanes = CATEGORIES.map((c) => inCategory(rest, c.slug));
    ordered = [];
    for (let i = 0; ordered.length < rest.length && i < rest.length; i++)
      for (const lane of lanes) if (lane[i]) ordered.push(lane[i]);
  }
  return [...tagged, ...ordered].slice(0, limit);
}
