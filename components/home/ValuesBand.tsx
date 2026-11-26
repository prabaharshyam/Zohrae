import { copy } from "@/copy/en";

/**
 * True brand facts in one still row, set apart by the gold dot from each
 * lamp's own switch. (Customer reviews go here once real ones exist;
 * invented testimonials would mislead buyers.)
 */
export function ValuesBand() {
  const items = copy.home.values;
  return (
    <section aria-label="Why Zohraé" className="border-y border-line py-8">
      <ul className="gutter mx-auto flex max-w-site flex-wrap items-center justify-center gap-x-8 gap-y-3">
        {items.map((v, i) => (
          <li key={v} className="font-display flex items-center gap-8 text-xl italic md:text-2xl">
            {i > 0 && <span aria-hidden className="size-1.5 rounded-full bg-ochre" />}
            {v}
          </li>
        ))}
      </ul>
    </section>
  );
}
