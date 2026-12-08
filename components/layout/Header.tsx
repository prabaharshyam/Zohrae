"use client";

import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { BagIcon, CloseIcon, HeartIcon, InstagramIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/ui/icons";
import { business } from "@/lib/business";
import { copy } from "@/copy/en";
import { cart, cartCount, useCart } from "@/lib/cart/store";
import { useWishlist } from "@/lib/wishlist/store";
import { useLenis } from "@/lib/motion/SmoothScroll";
import type { CategorySummary } from "@/lib/catalogue";

type NavCollection = { handle: string; title: string; eyebrow: string };

type NavProps = { collections: NavCollection[]; categories: CategorySummary[]; total: number };

export function Header({ collections, categories, total }: NavProps) {
  const pathname = usePathname();
  const lenis = useLenis();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const panelId = useId();
  const menuId = useId();
  const collectionsRef = useRef<HTMLLIElement>(null);
  const bag = useCart();
  const cartCountValue = cartCount(bag);
  const saved = useWishlist().length;

  // Over a section marked data-header-tone (the coloured lamp chapters), the
  // header takes on that section's own ground and ink instead of ivory.
  const [tone, setTone] = useState<{ bg: string; fg: string } | null>(null);
  useEffect(() => {
    let raf = 0;
    const probe = () => {
      raf = 0;
      const hit = document
        .elementsFromPoint(window.innerWidth / 2, 40)
        .find((el) => el instanceof HTMLElement && el.dataset.headerTone !== undefined);
      if (!hit) return setTone((t) => (t ? null : t));
      const cs = getComputedStyle(hit);
      setTone((t) =>
        t?.bg === cs.backgroundColor && t.fg === cs.color ? t : { bg: cs.backgroundColor, fg: cs.color },
      );
    };
    const schedule = () => (raf ||= requestAnimationFrame(probe));
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    const mo = new MutationObserver(schedule); // the light switch recolours chapters
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-lights"] });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      mo.disconnect();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on navigation (adjusting state during render, per React docs).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setCollectionsOpen(false);
  }

  // Lock scroll behind the mobile menu.
  useEffect(() => {
    if (!menuOpen) return;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
    };
  }, [menuOpen, lenis]);

  // Escape closes whichever menu is open; clicking outside closes the collections panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setCollectionsOpen(false);
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!collectionsRef.current?.contains(e.target as Node)) setCollectionsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  const [collectionsLink, ...otherLinks] = copy.nav.primary;
  const solid = scrolled || menuOpen || collectionsOpen;

  return (
    <>
      <a
        href="#main"
        className="label caps fixed left-4 top-3 z-[60] -translate-y-20 bg-espresso px-4 py-3 text-ivory focus:translate-y-0"
      >
        {copy.nav.skipToContent}
      </a>

      <header
        className={clsx(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,height,box-shadow] duration-500 ease-silk",
          solid
            ? "h-16 bg-[color-mix(in_oklab,var(--bg)_94%,transparent)] shadow-[0_1px_0_var(--line)] md:h-[68px]"
            : "h-[var(--header-h)]",
        )}
        style={
          tone && !menuOpen
            ? ({ "--bg": tone.bg, "--fg": tone.fg, "--line": "transparent", color: tone.fg } as React.CSSProperties)
            : undefined
        }
      >
        <div className="gutter mx-auto grid h-full max-w-site grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Left: menu (mobile) / primary nav (desktop) */}
          <div className="flex items-center">
            <button
              type="button"
              className="-ml-2 grid size-11 place-items-center md:hidden"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-label={menuOpen ? copy.nav.closeMenu : copy.nav.openMenu}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>

            <nav aria-label="Primary" className="hidden md:block">
              <ul className="label caps flex items-center gap-7">
                <li className="relative" ref={collectionsRef}>
                  <button
                    type="button"
                    className="py-3 uppercase tracking-[inherit] transition-colors hover:text-accent-text"
                    aria-expanded={collectionsOpen}
                    aria-controls={panelId}
                    onClick={() => setCollectionsOpen((v) => !v)}
                  >
                    {collectionsLink.label}
                  </button>
                  <ShopPanel
                    id={panelId}
                    open={collectionsOpen}
                    collections={collections}
                    categories={categories}
                    total={total}
                  />
                </li>
                {otherLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="py-3 transition-colors hover:text-accent-text"
                      aria-current={pathname.startsWith(item.href) ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Centre: wordmark */}
          <Link href="/" aria-label={copy.nav.home} data-easter className="block">
            <Logo
              variant="mark"
              title=""
              className={clsx(
                "transition-[width] duration-500 ease-silk",
                solid ? "w-[118px] md:w-[136px]" : "w-[132px] md:w-[176px]",
              )}
            />
          </Link>

          {/* Right: utilities */}
          <div className="-mr-2 flex items-center justify-end">
            <IconLink href="/journal" label={copy.nav.search} className="hidden sm:grid">
              <SearchIcon />
            </IconLink>
            <IconLink href="/dream-room" label={copy.nav.wishlist} className="relative hidden sm:grid">
              <HeartIcon />
              {saved > 0 && <span aria-hidden className="absolute right-2.5 top-2.5 size-1.5 rounded-full bg-ochre" />}
            </IconLink>
            <IconLink href="/account" label={copy.nav.account} className="hidden md:grid">
              <UserIcon />
            </IconLink>
            <Link
              href="/cart"
              data-cart-icon
              onClick={(e) => {
                e.preventDefault();
                cart.open();
              }}
              className="group flex h-11 items-center gap-2 px-2"
              aria-label={`${copy.nav.cart}, ${copy.cart.count(cartCountValue)}`}
            >
              <span className="label caps hidden lg:inline">{copy.nav.cart}</span>
              <span className="relative">
                <BagIcon />
                <span className="absolute -right-1.5 -top-1 grid size-4 place-items-center rounded-full bg-ochre text-[9px] font-normal text-espresso">
                  {cartCountValue}
                </span>
              </span>
            </Link>
          </div>
        </div>
      </header>

      <MobileMenu id={menuId} open={menuOpen} collections={collections} categories={categories} total={total} />
    </>
  );
}

function IconLink({
  href,
  label,
  className,
  children,
}: {
  href: string;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={clsx("size-11 place-items-center transition-colors hover:text-accent-text", className)}
    >
      {children}
    </Link>
  );
}

function Thumb({ src }: { src?: CategorySummary["cover"] }) {
  return (
    <span className="relative block size-16 shrink-0 overflow-hidden bg-bg">
      {src && (
        <Image src={src.url} alt="" fill sizes="64px" className={clsx("object-cover", src.onWhite && "on-white")} />
      )}
    </span>
  );
}

/** Desktop "Shop" panel: the four categories with a photo and a count, then the collections. */
function ShopPanel({ id, open, collections, categories, total }: NavProps & { id: string; open: boolean }) {
  return (
    <div
      id={id}
      hidden={!open}
      className="absolute left-0 top-full mt-3 grid w-[min(760px,86vw)] grid-cols-[1.4fr_1fr] gap-10 border border-line bg-bg-raised p-8 shadow-[0_30px_60px_-30px_rgba(42,29,21,0.35)]"
    >
      <div>
        <p className="label mb-5 text-fg-muted">{copy.nav.shopMenuTitle}</p>
        <ul className="space-y-3 normal-case tracking-normal">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/shop/${c.slug}`} className="group flex items-center gap-4">
                <Thumb src={c.cover} />
                <span>
                  <span className="font-display block text-2xl transition-colors group-hover:text-accent-text">
                    {c.title}
                  </span>
                  <span className="label block text-xs text-fg-muted">{copy.home.categories.cta(c.count)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/shop" className="label caps mt-6 inline-block border-b border-current/40 pb-1">
          {copy.nav.shopAll(total)}
        </Link>
      </div>
      <div>
        <p className="label mb-5 text-fg-muted">{copy.nav.collectionsMenuTitle}</p>
        <ul className="space-y-3 normal-case tracking-normal">
          {collections.map((c) => (
            <li key={c.handle}>
              <Link href={`/collections/${c.handle}`} className="group block">
                <span className="label block text-[10px] text-fg-muted">{c.eyebrow}</span>
                <span className="font-display block text-lg transition-colors group-hover:text-accent-text">
                  {c.title}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function MobileMenu({ id, open, collections, categories, total }: NavProps & { id: string; open: boolean }) {
  return (
    <div id={id} hidden={!open} className="fixed inset-0 z-40 overflow-y-auto bg-bg pt-20 md:hidden">
      <nav aria-label="Mobile" className="gutter flex min-h-full flex-col pb-10">
        <p className="label mb-4 text-fg-muted">{copy.nav.shopMenuTitle}</p>
        <ul className="divide-y divide-line border-y border-line">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/shop/${c.slug}`} className="flex items-center gap-4 py-3">
                <Thumb src={c.cover} />
                <span className="font-display flex-1 text-[1.9rem] leading-tight">{c.title}</span>
                <span className="label text-xs text-fg-muted">{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/shop" className="label caps mt-5 self-start border-b border-current/40 pb-1">
          {copy.nav.shopAll(total)}
        </Link>
        <p className="label mb-3 mt-10 text-fg-muted">{copy.nav.collectionsMenuTitle}</p>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
          {collections.map((c) => (
            <li key={c.handle}>
              <Link href={`/collections/${c.handle}`} className="font-display block py-1 text-lg">
                {c.title}
              </Link>
            </li>
          ))}
        </ul>
        <hr className="hairline my-8" />
        <ul className="label caps space-y-5">
          {copy.nav.primary.slice(1).map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="block py-1">
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/light-finder" className="block py-1">
              {copy.home.heroGhostCta}
            </Link>
          </li>
          <li>
            <Link href="/account" className="block py-1">
              {copy.nav.account}
            </Link>
          </li>
        </ul>
        <div className="mt-auto flex items-end justify-between gap-6 pt-12">
          <Logo variant="full" title="" className="w-48 opacity-80" />
          {business.instagram && (
            <a
              href={business.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={copy.footer.instagram}
              className="grid size-11 shrink-0 place-items-center rounded-full border border-line"
            >
              <InstagramIcon />
            </a>
          )}
        </div>
      </nav>
    </div>
  );
}
