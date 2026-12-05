import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { COOKIE_TINS, type CookieTin } from "@/lib/cookie-tins";

export type TinRow = {
  id: string;
  slug: string;
  name: string;
  blurb: string;
  price_duo: number;
  price_share: number;
  price_gather: number;
  sort_order: number;
  active: boolean;
  updated_at: string;
};

// The table is new, so it is not in the generated Supabase types yet.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const tinsTable = () => (supabase as any).from("cookie_tin_flavours");

/**
 * Public site: the live menu from Supabase (edited in Admin -> Cookie Tins).
 * `ready` is false until it has loaded, so a stale price is never flashed.
 * If the table is missing or empty, the built-in menu in cookie-tins.ts is used.
 */
export function useCookieTins(): { tins: CookieTin[]; ready: boolean } {
  const [tins, setTins] = useState<CookieTin[]>(COOKIE_TINS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await tinsTable()
          .select("slug, name, blurb, price_duo, price_share, price_gather")
          .eq("active", true)
          .order("sort_order", { ascending: true });
        if (!cancelled && !error && data && data.length > 0) {
          setTins(
            (data as TinRow[]).map((r) => ({
              slug: r.slug,
              name: r.name,
              blurb: r.blurb ?? "",
              prices: { duo: r.price_duo, share: r.price_share, gather: r.price_gather },
            })),
          );
        }
      } catch {
        /* keep the built-in menu */
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { tins, ready };
}
