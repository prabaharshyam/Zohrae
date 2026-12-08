/**
 * Storefront domain types. Both the mock layer and the Shopify adapter
 * return exactly these shapes, so components never know which is active.
 * Field names mirror the `zohrae.*` metafields described in SHOPIFY-SETUP.md.
 */

export type CurrencyCode = "INR";

export type Money = {
  /** Major units, tax-inclusive (₹4,200 → 4200). */
  amount: number;
  currencyCode: CurrencyCode;
};

export type ImageAsset = {
  url: string;
  width: number;
  height: number;
  alt: string;
  /** Shot on a white studio backdrop: blend into the page in day mode. */
  onWhite?: boolean;
  /** A full styled photograph (not a cut-out): fill the frame. */
  scene?: boolean;
  /** Where the lamp's own switch sits in the photo (fractions of width and height). */
  switchAt?: [number, number];
};

export type ProductType = "Lamp" | "Vase" | "Planter" | "Art Frame" | "Decor" | "Custom Gift" | "Wedding";

export type ProductSpecs = {
  dimensions?: string;
  weight?: string;
  material?: string;
  finish?: string;
  bulbType?: string;
  cableLength?: string;
};

export type SelectedOption = { name: string; value: string };

export type ProductVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  price: Money;
  compareAtPrice?: Money;
  selectedOptions: SelectedOption[];
  /** Swatch colour for visual variant selectors. */
  swatch?: string;
};

export type Product = {
  id: string;
  handle: string;
  title: string;
  type: ProductType;
  /** One seductive line under the name. */
  tagline: string;
  description: string;
  /** Designer's note (metafield `story`). */
  story?: string;
  priceRange: { min: Money; max: Money };
  variants: ProductVariant[];
  options: { name: string; values: string[] }[];
  availableForSale: boolean;
  tags: string[];
  collections: string[];
  /** When the product was added (ISO date); drives "New in". */
  createdAt?: string;

  /** Gallery images; the first is the card shot (for lamps: the switched-off cut-out). Empty → placeholder. */
  images: ImageAsset[];
  /** Matched pair, identical framing: what the light switch crossfades between (metafields `image_off`, `image_on`). */
  imageOff?: ImageAsset;
  imageOn?: ImageAsset;
  /** Showroom scene pair (metafields `stage_off`, `stage_on`), same framing. */
  stage?: { off: ImageAsset; on?: ImageAsset };
  lifestyle?: ImageAsset & { room?: string };
  lifestyleOn?: ImageAsset & { room?: string };
  modelGlb?: string;
  modelUsdz?: string;

  specs: ProductSpecs;
  personalise?: Personalise;
  /** Priced per piece (wedding badges, magnets): "₹149 / piece", with a minimum quantity. */
  unit?: { label: "piece"; min: number };
  handcraftHours?: number;
  editionSize?: number;
};

/** How a product is personalised on its page (metafield `personalise`, JSON). */
export type PersonaliseKind =
  "tumbler" | "glass" | "coasters" | "tray" | "badge" | "badge-set" | "magnet" | "magnet-set" | "frame";
export type Personalise = {
  kind: PersonaliseKind;
  /** The main line of text (a name, initials, a family name). */
  text?: { label: string; placeholder: string; max: number; optional?: boolean };
  /** A second, smaller line (a year, a date). */
  subtext?: { label: string; placeholder: string; max: number; optional?: boolean };
  /** Offer the lettering styles (Script, Calligraphy, Classic, Modern). */
  lettering?: boolean;
  /** Ink or foil colours for the lettering. */
  inks?: { name: string; hex: string }[];
  /** The customer sends a photograph. */
  photo?: boolean;
  /** Wedding roles to choose from (badges). */
  roles?: string[];
  /** Days to make before dispatch, for the "Need it by" check. */
  leadDays: number;
  /** Large orders: show the WhatsApp concierge. */
  bulk?: boolean;
};

export type Collection = {
  handle: string;
  title: string;
  /** Short French/Italian flourish or Roman numeral line shown above the title. */
  eyebrow: string;
  description: string;
  /** Hidden collections exist for merchandising but aren't in the main menu. */
  hidden?: boolean;
};

export type ProductQuery = {
  collection?: string;
  type?: ProductType;
  limit?: number;
};

export interface Commerce {
  getCollections(): Promise<Collection[]>;
  getCollection(handle: string): Promise<Collection | undefined>;
  getProducts(query?: ProductQuery): Promise<Product[]>;
  getProduct(handle: string): Promise<Product | undefined>;
}
