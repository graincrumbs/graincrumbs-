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

// The gallery table is new, so the generated Supabase types don't know it yet.
const db = supabase as unknown as { from: (table: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any

export function useGalleryItems() {
  const [items, setItems] = useState<GalleryItem[]>([]);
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
        /* nothing to show */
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
