"use client";

import clsx from "clsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { LightsPill } from "@/components/light/LightsPill";
import { ProductCard } from "@/components/product/ProductCard";
import { CloseIcon } from "@/components/ui/icons";
import { copy } from "@/copy/en";
import type { Product } from "@/lib/commerce/types";

type Sort = "featured" | "price-asc" | "price-desc" | "new";
type Band = { id: string; label: string; min: number; max: number };

/** Options worth filtering by, when the products carry them (Finish on lamps and vases, Size on frames). */
const OPTION_FILTERS = ["Finish", "Size"];
/** Cards per page before "Show more". */
const PAGE = 24;

const price = (p: Product) => p.priceRange.min.amount;

/** Round to a price a person would say out loud: ₹149 → 150, ₹2,340 → 2,500. */
function nice(n: number) {
  const step = n < 1000 ? 100 : 500;
  return Math.max(step, Math.round(n / step) * step);
}

/**
 * Price bands worked out from the products on the page, so ₹149 badges and
 * ₹4,900 lamps each get bands that mean something. None for small or
 * evenly priced sets.
 */
function priceBands(products: Product[]): Band[] {
  const prices = products.map(price).sort((a, b) => a - b);
  if (prices.length < 6 || prices.at(-1)! < prices[0] * 1.5) return [];
  const cuts = [
    ...new Set([nice(prices[Math.floor(prices.length / 3)]), nice(prices[Math.floor((prices.length * 2) / 3)])]),
  ]
    .filter((c) => c > prices[0] && c <= prices.at(-1)!)
    .sort((a, b) => a - b);
  if (!cuts.length) return [];
  const edges = [0, ...cuts, Infinity];
  return edges.slice(0, -1).map((min, i) => {
    const max = edges[i + 1];
    const label =
      min === 0 ? copy.shop.under(max) : max === Infinity ? copy.shop.over(min) : copy.shop.between(min, max);
    return { id: `${min}-${max}`, label, min, max };
  });
}

/** Values of an option across the products (only when there's a real choice). */
function optionValues(products: Product[], name: string) {
  const values = [...new Set(products.flatMap((p) => p.options.find((o) => o.name === name)?.values ?? []))].filter(
    (v) => !/^as shown$/i.test(v),
  );
  return values.length > 1 && values.length <= 10 ? values : [];
}

/**
 * A grid with filters built from its own products: type, price bands, Finish and
 * Size, and sorting. Lamps share one switch. On phones the filters live in a
 * bottom sheet; long lists load 24 at a time.
 */
export function CollectionBrowser({ products, typeFilter = true }: { products: Product[]; typeFilter?: boolean }) {
  const types = useMemo(() => (typeFilter ? [...new Set(products.map((p) => p.type))] : []), [products, typeFilter]);
  const bands = useMemo(() => priceBands(products), [products]);
  // Finish and Size only make sense within one category, not across the whole shop.
  const options = useMemo(
    () =>
      typeFilter
        ? OPTION_FILTERS.map((name) => ({ name, values: optionValues(products, name) })).filter((o) => o.values.length)
        : [],
    [products, typeFilter],
  );

  const [type, setType] = useState("all");
  const [band, setBand] = useState("all");
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [sort, setSort] = useState<Sort>("featured");
  const [limit, setLimit] = useState(PAGE);
  const [sheet, setSheet] = useState(false);
  // Cards rise in when the filter changes, not on first load (the first photos are what we wait for).
  const [changed, setChanged] = useState(false);
  const touch = () => (setChanged(true), setLimit(PAGE));

  const shown = useMemo(() => {
    const b = bands.find((x) => x.id === band);
    const list = products.filter(
      (p) =>
        (type === "all" || p.type === type) &&
        (!b || (price(p) >= b.min && price(p) < b.max)) &&
        Object.entries(picked).every(([name, v]) => p.options.find((o) => o.name === name)?.values.includes(v)),
    );
    const isNew = (p: Product) => Number(p.tags.includes("new"));
    const by = {
      featured: () => 0,
      "price-asc": (a: Product, b: Product) => price(a) - price(b),
      "price-desc": (a: Product, b: Product) => price(b) - price(a),
      new: (a: Product, b: Product) => isNew(b) - isNew(a) || (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
    }[sort];
    return [...list].sort(by);
  }, [products, type, band, bands, picked, sort]);
  const page = shown.slice(0, limit);
  const lamps = page.filter((p) => p.imageOn).map((p) => p.handle);
  const active = (band !== "all" ? 1 : 0) + Object.keys(picked).length + (sort !== "featured" ? 1 : 0);

  const chip = (on: boolean) =>
    clsx(
      "label h-9 shrink-0 whitespace-nowrap rounded-full border px-4 text-[10px] transition-colors",
      on ? "border-fg bg-fg text-bg" : "border-line text-fg-muted hover:border-current hover:text-fg",
    );
  const pick = (name: string, v: string) => {
    setPicked(({ [name]: current, ...rest }) => (current === v ? rest : { ...rest, [name]: v }));
    touch();
  };
  const clear = () => (setBand("all"), setPicked({}), setSort("featured"), touch());

  // The finer filters: a row on desktop, the bottom sheet on phones.
  const finer = (inSheet: boolean) => (
    <>
      {bands.length > 0 && (
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className={clsx("label text-xs text-fg-muted", inSheet ? "mb-3" : "sr-only")}>
            {copy.shop.price}
          </legend>
          {[{ id: "all", label: copy.shop.allPrices }, ...bands].map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={band === b.id}
              onClick={() => (setBand(b.id), touch())}
              className={chip(band === b.id)}
            >
              {b.label}
            </button>
          ))}
        </fieldset>
      )}
      {options.map((o) =>
        inSheet ? (
          <fieldset key={o.name} className="flex flex-wrap gap-2">
            <legend className="label mb-3 text-xs text-fg-muted">{o.name}</legend>
            {o.values.map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={picked[o.name] === v}
                onClick={() => pick(o.name, v)}
                className={chip(picked[o.name] === v)}
              >
                {v}
              </button>
            ))}
          </fieldset>
        ) : (
          <label key={o.name} className="label flex items-center gap-2 text-xs text-fg-muted">
            {o.name}
            <select
              value={picked[o.name] ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                setPicked((all) => {
                  const next = { ...all };
                  if (v) next[o.name] = v;
                  else delete next[o.name];
                  return next;
                });
                touch();
              }}
              className="label h-9 border border-line bg-bg px-2 text-xs text-fg"
            >
              <option value="">{copy.shop.all}</option>
              {o.values.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        ),
      )}
    </>
  );

  const sortSelect = (
    <label className="label flex items-center gap-2 text-xs text-fg-muted">
      {copy.shop.sort}
      <select
        value={sort}
        onChange={(e) => (setSort(e.target.value as Sort), touch())}
        className="label h-9 border border-line bg-bg px-2 text-xs text-fg"
      >
        <option value="featured">{copy.shop.sortFeatured}</option>
        <option value="new">{copy.shop.sortNew}</option>
        <option value="price-asc">{copy.shop.sortPriceAsc}</option>
        <option value="price-desc">{copy.shop.sortPriceDesc}</option>
      </select>
    </label>
  );

  return (
    <>
      <div className="sticky top-16 z-30 -mx-[var(--gutter)] mt-8 flex items-center gap-2 border-y border-line bg-bg/95 px-[var(--gutter)] py-3 md:top-[68px] md:flex-wrap">
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto [scrollbar-width:none] md:flex-wrap md:overflow-visible">
          {types.length > 1 && (
            <>
              {["all", ...types].map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={type === t}
                  onClick={() => (setType(t), touch())}
                  className={chip(type === t)}
                >
                  {t === "all" ? copy.shop.all : t}
                </button>
              ))}
              <span aria-hidden className="mx-1 hidden h-5 w-px bg-line md:block" />
            </>
          )}
          <div className="hidden flex-wrap items-center gap-x-4 gap-y-2 md:flex">{finer(false)}</div>
        </div>
        <div className="flex shrink-0 items-center gap-3 md:ml-auto md:gap-4">
          {lamps.length > 0 && <LightsPill handles={lamps} />}
          <div className="hidden md:block">{sortSelect}</div>
          <button
            type="button"
            onClick={() => setSheet(true)}
            aria-haspopup="dialog"
            className="label flex h-9 shrink-0 items-center gap-2 rounded-full border border-fg px-4 text-[10px] md:hidden"
          >
            {copy.shop.filters}
            {active > 0 && (
              <span className="grid size-4 place-items-center rounded-full bg-fg text-[9px] text-bg">{active}</span>
            )}
          </button>
        </div>
      </div>

      <FilterSheet
        open={sheet}
        onClose={() => setSheet(false)}
        count={shown.length}
        onClear={active ? clear : undefined}
      >
        <div className="space-y-8">
          {finer(true)}
          {sortSelect}
        </div>
      </FilterSheet>

      <h2 className="sr-only">{copy.shop.pieces}</h2>
      <p className="label mt-8 text-xs text-fg-muted" aria-live="polite">
        {copy.cart.count(shown.length)}
      </p>
      {shown.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-display text-2xl italic text-fg-muted">{copy.shop.none}</p>
          <button
            type="button"
            onClick={() => (setType("all"), clear())}
            className="label caps mt-6 border-b border-current/40 pb-1"
          >
            {copy.shop.clear}
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-14 md:grid-cols-3 md:gap-x-8 xl:grid-cols-4">
            {page.map((p, i) => (
              <div
                key={p.id}
                className={changed ? "shop-card" : undefined}
                style={{ animationDelay: `${Math.min(i % PAGE, 8) * 60}ms` }}
              >
                <ProductCard product={p} priority={i < 2} />
              </div>
            ))}
          </div>
          {shown.length > page.length && (
            <div className="mt-16 flex flex-col items-center gap-4">
              <p className="label text-xs text-fg-muted">{copy.shop.shownOf(page.length, shown.length)}</p>
              <button
                type="button"
                onClick={() => (setChanged(true), setLimit((n) => n + PAGE))}
                className="label caps h-12 border border-current/40 px-8 transition-colors hover:border-current"
              >
                {copy.shop.loadMore(Math.min(PAGE, shown.length - page.length))}
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}

/** Phone filters: a sheet from the bottom, closed by Escape, the scrim or the results button. */
function FilterSheet({
  open,
  onClose,
  count,
  onClear,
  children,
}: {
  open: boolean;
  onClose: () => void;
  count: number;
  onClear?: () => void;
  children: React.ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => (removeEventListener("keydown", onKey), back?.focus());
  }, [open, onClose]);

  return (
    <div className={clsx("fixed inset-0 z-[60] md:hidden", !open && "pointer-events-none")} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={clsx(
          "absolute inset-0 bg-espresso/40 transition-opacity duration-500",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={copy.shop.filters}
        tabIndex={-1}
        inert={!open}
        className={clsx(
          "absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col rounded-t-2xl bg-bg text-fg shadow-[0_-30px_60px_rgb(0_0_0/0.2)] outline-none transition-transform duration-500 ease-silk",
          open ? "translate-y-0" : "translate-y-full",
        )}
      >
        <div className="gutter flex items-center justify-between border-b border-line py-4">
          <p className="label caps text-xs">{copy.shop.filters}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.shop.closeFilters}
            className="-mr-2 grid size-11 place-items-center"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="gutter flex-1 overflow-y-auto py-6" data-lenis-prevent>
          {children}
        </div>
        <div className="gutter flex items-center gap-4 border-t border-line py-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
          {onClear && (
            <button type="button" onClick={onClear} className="label caps border-b border-current/40 pb-1 text-xs">
              {copy.shop.clear}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="label caps ml-auto h-12 flex-1 bg-ochre px-6 text-espresso"
          >
            {copy.shop.showResults(count)}
          </button>
        </div>
      </div>
    </div>
  );
}
