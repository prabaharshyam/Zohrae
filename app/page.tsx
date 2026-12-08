import { ArtWall } from "@/components/home/ArtWall";
import { Atelier } from "@/components/home/Atelier";
import { Circle } from "@/components/home/Circle";
import { Conscious } from "@/components/home/Conscious";
import { Hero } from "@/components/home/Hero";
import { LampChapters } from "@/components/home/LampChapters";
import { NewIn } from "@/components/home/NewIn";
import { ShopByCategory } from "@/components/home/CategoryTiles";
import { Preloader } from "@/components/home/Preloader";
import { ShopTheRoom } from "@/components/home/ShopTheRoom";
import { Teasers } from "@/components/home/Teasers";
import { ValuesBand } from "@/components/home/ValuesBand";
import { Vessels } from "@/components/home/Vessels";
import { WhyLight } from "@/components/home/WhyLight";
import { newIn } from "@/lib/catalogue";
import { getProducts } from "@/lib/commerce";

/**
 * Home: one continuous story, chapter by chapter.
 * Intro → hero → shop by category → spotlight chapters → new in → why light matters → the atelier →
 * vessels → art for the walls → conscious luxury → gifts & weddings → shop the room → the Circle.
 */
export default async function HomePage() {
  const [all, lamps, vessels, planters, frames] = await Promise.all([
    getProducts(),
    getProducts({ collection: "lumiere" }),
    getProducts({ collection: "vases-vessels" }),
    getProducts({ collection: "planters" }),
    getProducts({ collection: "art-frames" }),
  ]);
  // Merchandising by tag: one "signature" lamp for the hero, up to three
  // "featured" lamps for the scrolling chapters, and "new" pieces first in New in.
  const hero = lamps.find((p) => p.tags.includes("signature")) ?? lamps[0];
  const featured = lamps.filter((p) => p.tags.includes("featured") && p !== hero).slice(0, 3);

  return (
    <>
      <Preloader />
      {hero && <Hero product={hero} />}
      <ShopByCategory products={all} />
      <LampChapters lamps={featured} />
      <NewIn products={newIn(all)} total={all.length} />
      <WhyLight />
      <Atelier />
      <Vessels products={[...vessels, ...planters]} />
      <ArtWall frames={frames} />
      <Conscious />
      <Teasers />
      <ShopTheRoom products={lamps} />
      <ValuesBand />
      <Circle />
    </>
  );
}
