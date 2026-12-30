import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useLiveProducts } from "@/lib/use-products";
import { useCookieTins } from "@/lib/use-cookie-tins";
import { useMenuItems } from "@/lib/use-menu-items";

export const MENU_TYPES = ["Brownies", "Assorted Brownies", "Mini Cookies", "Cookie Tins"] as const;
export type MenuType = (typeof MENU_TYPES)[number];
export type Qty = Record<string, number>;
export type OrderLine = { key: string; group: MenuType; name: string; price: number; qty: number };

// Starting prices for 100 g and 200 g. Prices saved in admin win over these.
const COOKIES = [
  ["ginger-cinnamon", "Ginger Cinnamon", 159, 289],
  ["chocolate-vanilla", "Chocolate Vanilla Marble", 159, 299],
  ["tiramisu", "Tiramisu", 189, 319],
  ["belgian-chocolate", "Belgian Chocolate", 189, 309],
  ["dubai-pista-kunafa", "Pistachio Kunafa", 199, 359],
  ["hazelnut", "Hazelnut", 210, 359],
] as const;

const TIN_OPTIONS = [
  ["duo", "Duo — 140 g"],
  ["share", "Share — 250 g"],
  ["gather", "Gather — 500 g"],
] as const;

type Item = Omit<OrderLine, "qty"> & { label: string; choice: string };

/** Every orderable item, and the ones the customer has picked. */
export function useOrderCatalog(qty: Qty) {
  const { products } = useLiveProducts();
  const { tins } = useCookieTins();
  const menu = useMenuItems();

  const item = (group: MenuType, key: string, choice: string, label: string, name: string, price: number): Item =>
    ({ group, key, choice, label, name, price });

  const items: Item[] = [
    ...products
      .filter((p) => p.status === "live")
      .map((p) => item("Brownies", `brownie:${p.slug}`, "", p.name, p.name, p.price)),
    ...[4, 6].map((n, i) => {
      const saved = menu["assorted-box"];
      const price = (i ? saved?.price2 : saved?.price) ?? (i ? 749 : 449);
      return item("Assorted Brownies", `box:${n}`, "", `Box of ${n}`, `Assorted Brownies, Box of ${n}`, price);
    }),
    ...COOKIES.flatMap(([slug, flavour, small, large]) =>
      ["100 g", "200 g"].map((size, i) =>
        item("Mini Cookies", `cookie:${slug}:${size}`, flavour, size, `${flavour} Mini Cookies (${size})`,
          (i ? menu[slug]?.price2 : menu[slug]?.price) ?? (i ? large : small)),
      ),
    ),
    item("Mini Cookies", "cookie:assorted", "", "Assorted Pack, 200 g (all six flavours)",
      "Assorted Mini Cookies Pack (200 g)", menu["cookie-assorted"]?.price ?? 349),
    ...tins.flatMap((t) =>
      TIN_OPTIONS.map(([size, label]) =>
        item("Cookie Tins", `tin:${t.slug}:${size}`, t.name, label, `${t.name} Cookie Tin (${label})`, t.prices[size]),
      ),
    ),
  ];

  const lines: OrderLine[] = items
    .filter((i) => qty[i.key] > 0)
    .map(({ key, group, name, price }) => ({ key, group, name, price, qty: qty[key] }));

  return { items, lines, total: lines.reduce((sum, l) => sum + l.price * l.qty, 0) };
}

export function OrderPicker({
  type,
  catalog,
  qty,
  setQty,
}: {
  type: MenuType;
  catalog: ReturnType<typeof useOrderCatalog>;
  qty: Qty;
  setQty: (key: string, value: number) => void;
}) {
  const [flavour, setFlavour] = useState<Record<string, string>>({});
  const [size, setSize] = useState<Record<string, string>>({});
  const [count, setCount] = useState(1);
  const items = catalog.items.filter((i) => i.group === type);

  // What the dropdown lists: brownie flavours, or the flavour of a cookie or tin.
  const flavourOf = (i: Item) => (type === "Brownies" ? i.label : i.choice || (type === "Mini Cookies" ? i.label : ""));
  const flavours = [...new Set(items.map(flavourOf).filter(Boolean))];
  const chosenFlavour = flavours.includes(flavour[type]) ? flavour[type] : flavours[0];
  const sizes = items.filter((i) => !chosenFlavour || flavourOf(i) === chosenFlavour);
  const selected = sizes.find((i) => i.key === size[type]) ?? sizes[0];
  // The Assorted Pack and brownies have one size only, so there is nothing to choose.
  const showSizes = type !== "Brownies" && sizes.length > 1;

  const label = "text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground";
  const round = "grid h-11 w-11 place-items-center rounded-full border border-border bg-background disabled:opacity-40";

  const add = () => {
    if (!selected) return;
    setQty(selected.key, (qty[selected.key] ?? 0) + count);
    setCount(1);
  };

  return (
    <div className="space-y-5 sm:col-span-2">
      {flavours.length > 0 && (
        <label className="block">
          <span className={`mb-2 block ${label}`}>Flavour</span>
          <select
            value={chosenFlavour}
            onChange={(e) => setFlavour((f) => ({ ...f, [type]: e.target.value }))}
            className="w-full rounded-md border border-input bg-background px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)] focus:ring-2 focus:ring-[color:var(--gold)]/30"
          >
            {flavours.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
      )}

      {showSizes && (
        <div>
          <p className={`mb-2 ${label}`}>{type === "Assorted Brownies" ? "Box size" : "Size"}</p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((i) => (
              <button
                key={i.key}
                type="button"
                aria-pressed={i.key === selected.key}
                onClick={() => setSize((s) => ({ ...s, [type]: i.key }))}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  i.key === selected.key
                    ? "border-[color:var(--chocolate-dark)] bg-[color:var(--chocolate-dark)] text-[color:var(--cream)]"
                    : "border-border bg-background hover:border-[color:var(--gold)]"
                }`}
              >
                {i.label} · ₹{i.price}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className={`mb-2 ${label}`}>
          {type === "Brownies" ? "Number of pieces" : type === "Assorted Brownies" ? "Number of boxes" : "Quantity"}
        </p>
        <div className="flex items-center gap-4">
          <button type="button" aria-label="Decrease quantity" disabled={count <= 1} onClick={() => setCount(count - 1)} className={round}>
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center font-display text-2xl" aria-live="polite">{count}</span>
          <button type="button" aria-label="Increase quantity" disabled={count >= 99} onClick={() => setCount(count + 1)} className={round}>
            <Plus className="h-4 w-4" />
          </button>
          {selected && <span className="ml-auto text-sm text-muted-foreground">₹{selected.price} each</span>}
        </div>
      </div>

      <button type="button" onClick={add} disabled={!selected} className="btn-primary w-full justify-center">
        Add product <Plus className="h-4 w-4" />
      </button>

      <div className="border-t border-border pt-5">
        <h3 className="font-display text-2xl">Your Order Summary</h3>
        {catalog.lines.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No products added yet.</p>
        ) : (
          <>
            <ul className="mt-3 space-y-2 text-sm">
              {catalog.lines.map((l) => (
                <li key={l.key} className="flex justify-between gap-3">
                  <span>{l.name} × {l.qty}</span>
                  <span className="flex shrink-0 gap-3">
                    ₹{l.price * l.qty}
                    <button type="button" onClick={() => setQty(l.key, 0)} className="text-xs underline">Remove</button>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 font-display text-xl">Estimated total: ₹{catalog.total}</p>
          </>
        )}
        <p className="mt-3 text-sm text-muted-foreground">
          Select another product above to continue adding items to your order.
        </p>
      </div>
    </div>
  );
}
