// Cookie Tin menu. Edit prices HERE (one place) — the website never shows grams.
// duo = default / starting price, share = mid size, gather = largest size.

export type TinSize = "duo" | "share" | "gather";

export const TIN_SIZES: { key: TinSize; label: string; serves: string }[] = [
  { key: "duo", label: "Duo", serves: "Enough for two" },
  { key: "share", label: "Share", serves: "For 3 to 4" },
  { key: "gather", label: "Gather", serves: "6 to 8, great for gifting" },
];

export type CookieTin = {
  slug: string;
  name: string;
  blurb: string;
  prices: Record<TinSize, number>;
};

export const COOKIE_TINS: CookieTin[] = [
  {
    slug: "og-choco-chip",
    name: "OG Choco Chip",
    blurb: "Buttery, classic, molten chips",
    prices: { duo: 270, share: 440, gather: 990 },
  },
  {
    slug: "double-choco-chip",
    name: "Double Choco Chip",
    blurb: "Deep cocoa, double the melt",
    prices: { duo: 280, share: 450, gather: 1040 },
  },
  {
    slug: "nutella",
    name: "Nutella",
    blurb: "A hazelnut swirl you can spoon",
    prices: { duo: 320, share: 540, gather: 1200 },
  },
  {
    slug: "biscoff",
    name: "Biscoff",
    blurb: "Caramelised, spiced, crumbly",
    prices: { duo: 420, share: 730, gather: 1580 },
  },
];

export const TIN_PROMISES = ["Pure butter", "Real couverture chocolate", "No maida in the cookie"];

export const TIN_FEATURES = [
  { title: "No Maida", note: "Cookie base only" },
  { title: "No Refined Sugar*", note: "See note below" },
  { title: "No Preservatives", note: "Baked in small batches" },
  { title: "Real Couverture Chocolate", note: "Cocoa butter, no vegetable oil" },
  { title: "Gluten Free", note: "Cookie base only" },
  { title: "Handcrafted with Pure Butter", note: "Warm it, then dig in" },
];

export const TIN_FOOTNOTE =
  "*Nutella and Biscoff contain refined sugar. Biscoff contains wheat. The cookie base is gluten-free and maida-free.";

export const BULK_DISCOUNTS = [
  { range: "10 to 49 tins", off: "10% off" },
  { range: "50 to 99 tins", off: "20% off" },
  { range: "100+ tins", off: "35% off" },
];

export const TIN_IMAGE = "/assets/grain-crumbs/cookie-tins/cookie-main-new.png";

export function formatPrice(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}
