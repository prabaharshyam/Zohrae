import clsx from "clsx";
import Link from "next/link";
import { CategoryTiles } from "@/components/home/CategoryTiles";
import { ButtonLink } from "@/components/ui/Button";
import { copy } from "@/copy/en";
import { CATEGORIES, inCategory, summarise, type Category } from "@/lib/catalogue";
import type { Product } from "@/lib/commerce/types";
import { whatsappHref } from "@/lib/format";
import { CollectionBrowser } from "./CollectionBrowser";

/**
 * The Shop: every piece, or one category of them, with the categories as tabs.
 * Built entirely from the catalogue, so it grows as products are added in Shopify.
 */
export function ShopView({ products, category }: { products: Product[]; category?: Category }) {
  const shown = category ? inCategory(products, category.slug) : products;
  const live = summarise(products);
  const tab = (active: boolean) =>
    clsx(
      "label caps flex h-11 shrink-0 items-center whitespace-nowrap border-b-2 px-1 text-xs transition-colors",
      active ? "border-current text-fg" : "border-transparent text-fg-muted hover:text-fg",
    );

  return (
    <div className="gutter mx-auto max-w-site pt-[calc(var(--header-h)+8vh)] pb-24">
      <header className="max-w-3xl">
        <p className="label text-fg-muted">{category ? category.eyebrow : copy.shop.eyebrow}</p>
        <h1 className="font-display mt-5 text-[length:var(--fs-h1)]">{category ? category.title : copy.shop.title}</h1>
        <p className="mt-6 max-w-xl text-fg-muted">{category ? category.description : copy.shop.description}</p>
      </header>

      <nav
        aria-label={copy.nav.shopMenuTitle}
        className="-mx-[var(--gutter)] mt-10 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none]"
      >
        <ul className="flex gap-6 md:gap-8">
          <li>
            <Link href="/shop" aria-current={!category ? "page" : undefined} className={tab(!category)}>
              {copy.shop.all} <span className="ml-1.5 text-fg-muted">{products.length}</span>
            </Link>
          </li>
          {live.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/shop/${c.slug}`}
                aria-current={category?.slug === c.slug ? "page" : undefined}
                className={tab(category?.slug === c.slug)}
              >
                {c.title} <span className="ml-1.5 text-fg-muted">{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {shown.length ? (
        <CollectionBrowser products={shown} typeFilter={!!category} />
      ) : (
        <ComingSoon title={category?.title ?? copy.shop.title} products={products} />
      )}
    </div>
  );
}

/** An empty category (reached from an old link): a calm promise and the way to everything else. */
export function ComingSoon({ title, products }: { title: string; products: Product[] }) {
  return (
    <section className="mt-16 border-t border-line pt-16">
      <div className="mx-auto max-w-xl text-center">
        <h2 className="font-display text-[length:var(--fs-h3)] italic">{copy.shop.soonTitle}</h2>
        <p className="mt-5 text-fg-muted">{copy.shop.soonBody}</p>
        <ButtonLink
          href={whatsappHref(copy.shop.soonHello(title))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8"
        >
          {copy.shop.soonCta}
        </ButtonLink>
      </div>
      {products.length > 0 && (
        <div className="mt-20">
          <p className="label mb-8 text-center text-fg-muted">{copy.shop.elsewhere}</p>
          <CategoryTiles products={products} />
        </div>
      )}
    </section>
  );
}

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
