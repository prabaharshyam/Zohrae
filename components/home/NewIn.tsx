import { LightsPill } from "@/components/light/LightsPill";
import { ProductCard } from "@/components/product/ProductCard";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { copy } from "@/copy/en";
import type { Product } from "@/lib/commerce/types";

/**
 * II · New in: the latest pieces from every category on the dark ground, lamps
 * with their own switch plus one pill to light them all. Tag a product `new` in
 * Shopify to put it first; otherwise the most recently added lead.
 */
export function NewIn({ products, total }: { products: Product[]; total: number }) {
  const t = copy.home.newIn;
  const shown = products;
  return (
    <section id="new-in" data-header-tone data-torch className="on-night relative py-24 md:py-36">
      <Reveal className="gutter relative z-[1] mx-auto max-w-site">
        <div className="reveal-item flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-[length:var(--fs-h2)]">{t.title}</h2>
            <p className="mt-4 text-fg-muted">{t.body}</p>
          </div>
          {shown.some((p) => p.imageOn) && <LightsPill handles={shown.filter((p) => p.imageOn).map((p) => p.handle)} />}
        </div>

        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-8 md:gap-y-16">
          {shown.map((p) => (
            <div key={p.id} className="reveal-item">
              <ProductCard product={p} />
            </div>
          ))}
        </div>

        <div className="reveal-item mt-16 flex justify-center">
          <ButtonLink href="/shop" variant="ghost" arrow>
            {t.cta(total)}
          </ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}
