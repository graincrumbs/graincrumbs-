import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { WHATSAPP_PLAIN_URL } from "@/lib/whatsapp";
import { useCart } from "@/lib/cart-context";

export const Route = createFileRoute("/mini-cookies")({
  head: () => ({
    meta: [
      { title: "Millet Mini Cookies — Grain Crumbs" },
      { name: "description", content: "Six millet mini cookie flavours in 100g and 200g packs." },
    ],
  }),
  component: MiniCookiesPage,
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

const SIZES = [
  { size: "100g", label: "100 g", count: "Approx. 11–14 cookies" },
  { size: "200g", label: "200 g", count: "Approx. 22–28 cookies" },
];

const FAQS = [
  ["How many cookies are in a pack?", "Approximately 11–14 in a 100 g pack and 22–28 in a 200 g pack."],
  ["Can I mix and match flavours?", "Message us on WhatsApp for an assorted tasting pack, subject to availability."],
  ["How should I store my cookies?", "Keep them in an airtight container in a cool, dry place, away from moisture and direct sunlight."],
];

function MiniCookiesPage() {
  const { addItem } = useCart();
  // Selected pack size per flavour (0 = 100 g, 1 = 200 g).
  const [picked, setPicked] = useState<Record<string, number>>({});

  return (
    <section className="section">
      <div className="container-prose">
        <div className="text-center">
          <h1 className="font-display text-4xl md:text-5xl">Mini Cookies</h1>
          <p className="mt-2 font-display text-2xl italic">Small Bites. Big Flavours.</p>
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

        <h2 className="mt-10 text-center font-display text-3xl">Explore Our Flavours</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {COOKIES.map((c) => {
            const index = picked[c.slug] ?? 0;
            return (
              <article key={c.slug} className="flex flex-col rounded-3xl border border-border bg-card p-3">
                <img src={img(c.slug)} alt={`${c.name} mini cookies`} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />
                <h3 className="mt-4 font-display text-2xl">{c.name}</h3>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">{c.text}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {SIZES.map((s, i) => (
                    <button
                      key={s.size}
                      type="button"
                      aria-pressed={index === i}
                      onClick={() => setPicked((p) => ({ ...p, [c.slug]: i }))}
                      className={`rounded-xl border p-3 text-left ${index === i ? "border-[color:var(--chocolate-dark)] ring-1 ring-[color:var(--chocolate-dark)]" : "border-border"}`}
                    >
                      <span className="block text-sm font-semibold">{s.label}</span>
                      <span className="block text-xl font-bold">₹{c.prices[i]}</span>
                      <span className="block text-xs text-muted-foreground">{s.count}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn-primary mt-3 w-full justify-center"
                  onClick={() => {
                    const { size } = SIZES[index];
                    addItem({ slug: `mini-cookie-${c.slug}-${size}`, name: `${c.name} Mini Cookies (${size})`, price: c.prices[index], image: img(c.slug) });
                    toast.success(`${c.name} (${size}) added to cart`);
                  }}
                >
                  Add to cart
                </button>
              </article>
            );
          })}
        </div>

        <div className="mt-12 rounded-3xl bg-[color:var(--chocolate-dark)] p-8 text-[color:var(--cream)]">
          <h2 className="font-display text-3xl text-[color:var(--cream)]">The Tasting Collection</h2>
          <p className="mt-2 text-sm">Discover your favourites, one little bite at a time.</p>
          <a href={WHATSAPP_PLAIN_URL} target="_blank" rel="noreferrer" className="mt-5 inline-flex rounded-full bg-[color:var(--cream)] px-5 py-2 text-sm font-semibold text-[color:var(--chocolate-dark)]">
            Explore Assorted Cookies →
          </a>
        </div>

        <h2 className="mt-12 font-display text-3xl">Good to know.</h2>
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
