import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type MenuItem = {
  key: string;
  label: string;
  price: number;
  price2: number | null;
  price_label: string;
  price2_label: string | null;
  image_url: string | null;
};

// The table is newer than the generated Supabase types.
export const menuTable = () => (supabase as any).from("menu_items");

/** Prices and photos saved in admin. Empty until loaded, so pages keep their built-in values. */
export function useMenuItems() {
  const [items, setItems] = useState<Record<string, MenuItem>>({});
  useEffect(() => {
    menuTable()
      .select("*")
      .then(({ data }: { data: MenuItem[] | null }) => {
        if (data) setItems(Object.fromEntries(data.map((r) => [r.key, r])));
      });
  }, []);
  return items;
}
