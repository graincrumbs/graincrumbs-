import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const GALLERY_CATEGORIES = [
  { key: "brownies", label: "Brownies" },
  { key: "cakes", label: "Cakes & Bentos" },
  { key: "mini-cookies", label: "Mini Cookies" },
  { key: "cookie-tins", label: "Cookie Tins" },
  { key: "chocolates", label: "Chocolates" },
  { key: "gifting", label: "Gifting" },
] as const;

export type GalleryItem = {
  id: string;
  image_url: string;
  category: string;
  caption: string | null;
  sort_order: number;
};

// Shown only until the first photo is added from the admin page,
// so the gallery is never empty on launch day.
const FALLBACK: GalleryItem[] = [
  ["cakes", "/assets/grain-crumbs/brownie-cake-feature.png"],
  ["brownies", "/assets/grain-crumbs/chocolate-walnut.png"],
  ["brownies", "/assets/grain-crumbs/mixed-berry-jam.png"],
  ["cakes", "/assets/grain-crumbs/cake-chocolate-walnut.png"],
  ["brownies", "/assets/grain-crumbs/coconut-bounty.png"],
  ["gifting", "/assets/grain-crumbs/gifting-hamper.png"],
  ["cakes", "/assets/grain-crumbs/cake-mixed-berry-jam.png"],
  ["brownies", "/assets/grain-crumbs/hazelnut-spread.png"],
  ["gifting", "/assets/grain-crumbs/gifting-premium.png"],
].map(([category, image_url], i) => ({
  id: `fallback-${i}`,
  image_url,
  category,
  caption: null,
  sort_order: i,
}));

// The gallery table is new, so the generated Supabase types don't know it yet.
const db = supabase as unknown as { from: (table: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any

export function useGalleryItems() {
  const [items, setItems] = useState<GalleryItem[]>(FALLBACK);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await db
          .from("gallery_items")
          .select("id,image_url,category,caption,sort_order")
          .eq("is_active", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false });
        if (!cancelled && !error && data && data.length > 0) setItems(data as GalleryItem[]);
      } catch {
        /* keep fallback */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { items, loading };
}
