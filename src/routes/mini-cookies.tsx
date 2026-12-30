import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { CartBar, MenuCard, Stepper } from "@/components/MenuGrid";
import { useMenuItems } from "@/lib/use-menu-items";
import { useCart } from "@/lib/cart-context";

export const Route = createFileRoute("/mini-cookies")({
  head: () => ({
    meta: [
      { title: "Millet Mini Cookies — Grain Crumbs" },
      { name: "description", content: "Six millet mini cookie flavours in 100g and 200g packs." },
    ],
  }),
  component: MiniCookiesPage,
  validateSearch: (s: Record<string, unknown>): { flavour?: string } =>
    typeof s.flavour === "string" ? { flavour: s.flavour } : {},
});

const img = (file: string) => `/assets/mini-cookies/${file}.jpg`;

// Edit names, descriptions and prices (100 g, 200 g) here.
const COOKIES = [
  { slug: "ginger-cinnamon", name: "Ginger Cinnamon", text: "Warm ginger, aromatic cinnamon and a comforting crunch.", prices: [159, 289] },
  { slug: "chocolate-vanilla", name: "Chocolate Vanilla Marble", text: "Classic vanilla meets rich chocolate.", prices: [159, 299] },
  { slug: "tiramisu", name: "Tiramisu", text: "Coffee-inspired with delicate cocoa notes.", prices: [189, 319] },
  { slug: "belgian-chocolate", name: "Belgian Chocolate", text: "Deep, rich chocolate flavour in every crunchy bite.", prices: [189, 309] },
  { slug: "dubai-pista-kunafa", name: "Pistachio Kunafa", text: "Nutty pistachio richness with a delicate crunch.", prices: [199, 359] },
  { slug: "hazelnut", name: "Hazelnut", text: "Rich, nutty and beautifully indulgent.", prices: [210, 359] },
];

const ASSORTED = {
  slug: "mini-cookie-assorted-200g",
  name: "Assorted Mini Cookies Pack (200g)",
  price: 349,
  image: img("tasting-collection"),
};

const SIZES = [
  { size: "100g", label: "100 g", count: "Approx. 11–14 cookies" },
  { size: "200g", label: "200 g", count: "Approx. 22–28 cookies" },
];

const FAQS = [
  ["How many cookies are in a pack?", "Approximately 11–14 in a 100 g pack and 22–28 in a 200 g pack."],
  ["Can I mix and match flavours?", "Our 200 g Assorted Pack has all six flavours. For any other combination, message us on WhatsApp."],
  ["How should I store my cookies?", "Keep them in an airtight container in a cool, dry place, away from moisture and direct sunlight."],
];

function MiniCookiesPage() {
  const { addItem, items, updateQuantity } = useCart();
  const navigate = useNavigate();
  const { flavour: openSlug } = Route.useSearch();
  const [qty, setQty] = useState(1);
  const menu = useMenuItems();
  // Values saved in admin win over the ones written above.
  const cookies = COOKIES.map((c) => {
    const m = menu[c.slug];
    return { ...c, prices: m ? [m.price, m.price2 ?? c.prices[1]] : c.prices, image: m?.image_url || img(c.slug) };
  });
  const assorted = {
    ...ASSORTED,
    price: menu["cookie-assorted"]?.price ?? ASSORTED.price,
    image: menu["cookie-assorted"]?.image_url || ASSORTED.image,
  };
  // Selected pack size per flavour (0 = 100 g, 1 = 200 g).
  const [picked, setPicked] = useState<Record<string, number>>({});

  const open = cookies.find((c) => c.slug === openSlug);
  if (open) {
    const index = picked[open.slug] ?? 0;
    const { size } = SIZES[index];
    const add = () => {
      const item = { slug: `mini-cookie-${open.slug}-${size}`, name: `${open.name} Mini Cookies (${size})`, price: open.prices[index], image: open.image };
      const already = items.find((x) => x.slug === item.slug)?.quantity ?? 0;
      addItem(item);
      updateQuantity(item.slug, already + qty);
      toast.success(`${open.name} (${size}) added to cart`);
      setQty(1);
    };
    return (
      <section className="section">
        <div className="container-prose max-w-xl">
          <Link to="/mini-cookies" search={{}} className="btn-outline mb-4">← All flavours</Link>
          <article className="rounded-3xl border border-border bg-card p-3">
            <img src={open.image} alt={`${open.name} mini cookies`} className="aspect-[4/3] w-full rounded-2xl object-cover" />
            <h1 className="mt-4 font-display text-4xl">{open.name}</h1>
            <p className="mt-2 text-muted-foreground">{open.text}</p>
            <p className="mt-2 text-sm italic text-[color:var(--gold)]">Gluten-Free · Jaggery Sweetened · Pure Butter</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {SIZES.map((s, i) => (
                <button
                  key={s.size}
                  type="button"
                  aria-pressed={index === i}
                  onClick={() => setPicked((p) => ({ ...p, [open.slug]: i }))}
                  className={`rounded-xl border p-3 text-left ${index === i ? "border-[color:var(--chocolate-dark)] ring-1 ring-[color:var(--chocolate-dark)]" : "border-border"}`}
                >
                  <span className="block text-sm font-semibold">{s.label}</span>
                  <span className="block font-display text-2xl text-[color:var(--chocolate)]">₹{open.prices[i]}</span>
                  <span className="block text-xs text-muted-foreground">{s.count}</span>
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <Stepper name={open.name} count={qty} onAdd={() => setQty(qty + 1)} onRemove={() => setQty(Math.max(1, qty - 1))} />
              <span className="font-display text-3xl text-[color:var(--chocolate)]">₹{open.prices[index] * qty}</span>
            </div>
            <button type="button" className="btn-primary mt-3 w-full justify-center" onClick={add}>Add to cart</button>
          </article>
        </div>
        <CartBar />
      </section>
    );
  }

  return (
    <section className="section">
      <CartBar />
      <div className="container-prose">
        <div className="text-center">
          <p className="eyebrow">Mini Cookies</p>
          <h1 className="mt-5 font-display text-5xl leading-[1.05] md:text-6xl">
            Small Bites.
            <span className="block italic text-[color:var(--chocolate)]">Big Flavours.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            All the joy of reaching for another cookie, in smaller bites. Choose your own portion and savour every little crunch.
          </p>
          <ul className="mx-auto mt-6 grid w-fit grid-cols-1 gap-3 text-left text-sm font-medium sm:grid-cols-2 sm:gap-x-10">
            {["100% Gluten-Free", "Jaggery Sweetened", "Intentionally Less Sweet", "Made with Pure Butter"].map((p) => (
              <li key={p} className="flex items-center gap-3">
                <span aria-hidden="true" className="text-[color:var(--gold)]">✓</span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <p className="eyebrow mt-14 text-center">Menu &amp; pricing</p>
        <h2 className="mt-3 text-center font-display text-4xl md:text-5xl">Explore Our Flavours</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-6">
          {cookies.map((c) => {
            const slug = `mini-cookie-${c.slug}-100g`;
            const count = items.find((x) => x.slug === slug)?.quantity ?? 0;
            return (
              <MenuCard
                key={c.slug}
                id={c.slug}
                image={c.image}
                name={c.name}
                price={<><span className="block text-xs font-normal text-muted-foreground">100 g</span>₹{c.prices[0]}</>}
                onOpen={() => {
                  setQty(1);
                  navigate({ to: "/mini-cookies", search: { flavour: c.slug } });
                }}
              >
                <Stepper
                  name={c.name}
                  count={count}
                  onAdd={() => addItem({ slug, name: `${c.name} Mini Cookies (100g)`, price: c.prices[0], image: c.image })}
                  onRemove={() => updateQuantity(slug, count - 1)}
                />
              </MenuCard>
            );
          })}
        </div>

        <article className="mx-auto mt-12 max-w-xl rounded-3xl border border-border bg-card p-3 text-center">
          <img src={assorted.image} alt="Assorted mini cookies on a plate" loading="lazy" className="w-full rounded-2xl" />
          <h3 className="mt-4 font-display text-4xl">Assorted Pack</h3>
          <p className="mt-3 px-2 text-muted-foreground">
            Can’t choose one flavour? Try all six Graincrumbs mini-cookie flavours in one 200g Assorted Pack — gluten-free, millet-based, jaggery-sweetened and intentionally less sweet — ₹{assorted.price}.
          </p>
          <p className="mt-4 font-display text-2xl text-[color:var(--chocolate)]">₹{assorted.price}</p>
          <button
            type="button"
            className="btn-primary mt-3 w-full justify-center"
            onClick={() => {
              addItem(assorted);
              toast.success("Assorted Pack added to cart");
            }}
          >
            Add to cart
          </button>
        </article>

        <h2 className="mt-14 font-display text-4xl md:text-5xl">Good to know.</h2>
        {FAQS.map(([q, a]) => (
          <details key={q} className="mt-3 rounded-xl border border-border bg-card px-4 py-3">
            <summary className="cursor-pointer font-medium">{q}</summary>
            <p className="mt-2 text-sm text-muted-foreground">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
