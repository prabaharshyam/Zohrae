import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categoryBySlug, ShopView } from "@/components/shop/ShopView";
import { CATEGORIES } from "@/lib/catalogue";
import { getProducts } from "@/lib/commerce";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const category = categoryBySlug((await params).category);
  return category
    ? { title: category.title, description: category.description, alternates: { canonical: `/shop/${category.slug}` } }
    : {};
}

/** One category of the shop. Empty categories still answer, with a "coming soon" note. */
export default async function ShopCategoryPage({ params }: PageProps<"/shop/[category]">) {
  const category = categoryBySlug((await params).category);
  if (!category) notFound();
  return <ShopView products={await getProducts()} category={category} />;
}
