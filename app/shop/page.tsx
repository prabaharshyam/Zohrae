import type { Metadata } from "next";
import { ShopView } from "@/components/shop/ShopView";
import { copy } from "@/copy/en";
import { getProducts } from "@/lib/commerce";

export const metadata: Metadata = {
  title: copy.shop.title.replace(/^The /, ""),
  description: copy.shop.description,
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  return <ShopView products={await getProducts()} />;
}
