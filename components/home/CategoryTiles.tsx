import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { copy } from "@/copy/en";
import { summarise } from "@/lib/catalogue";
import type { Product } from "@/lib/commerce/types";

/**
 * The four ways in, as photo tiles. Each cover is the category's signature (or
 * first) piece and each count is live, so the tiles keep up with Shopify.
 * A category with no pieces yet simply isn't shown.
 */
export function CategoryTiles({ products }: { products: Product[] }) {
  const categories = summarise(products);
  if (!categories.length) return null;
  return (
    <Reveal className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
      {categories.map((c, i) => (
        <Link key={c.slug} href={`/shop/${c.slug}`} className="reveal-item group block">
          <div className="relative aspect-[3/4] overflow-hidden bg-bg-raised">
            {c.cover && (
              <Image
                src={c.cover.url}
                alt=""
                fill
                priority={i < 2}
                sizes="(min-width: 768px) 25vw, 50vw"
                className={clsx(
                  "object-cover transition-transform duration-1000 ease-silk group-hover:scale-[1.04]",
                  c.cover.onWhite && "on-white",
                )}
              />
            )}
          </div>
          <p className="label mt-4 text-[10px] text-fg-muted">{c.eyebrow}</p>
          <h3 className="font-display mt-1.5 text-[1.45rem] leading-none transition-colors group-hover:text-accent-text md:text-3xl">
            {c.title}
          </h3>
          <p className="mt-2 text-sm text-fg-muted">{copy.home.categories.cta(c.count)}</p>
        </Link>
      ))}
    </Reveal>
  );
}

/** Home chapter right under the hero: every category on the second screen. */
export function ShopByCategory({ products }: { products: Product[] }) {
  return (
    <section aria-labelledby="shop-by-category" className="gutter mx-auto max-w-site py-20 md:py-28">
      <h2 id="shop-by-category" className="font-display mb-10 text-[length:var(--fs-h2)] md:mb-14">
        {copy.home.categories.title}
      </h2>
      <CategoryTiles products={products} />
    </section>
  );
}
