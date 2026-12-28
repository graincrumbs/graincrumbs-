import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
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

const COOKIES = [
  { slug: "ginger-cinnamon", name: "Ginger Cinnamon", sizes: [["100g", 169], ["200g", 299]] },
  { slug: "chocolate-vanilla", name: "Chocolate Vanilla", sizes: [["100g", 169], ["200g", 309]] },
  { slug: "belgian-chocolate", name: "Belgian Chocolate", sizes: [["100g", 199], ["200g", 329]] },
  { slug: "tiramisu", name: "Tiramisu", sizes: [["100g", 199], ["200g", 329]] },
  { slug: "dubai-pista-kunafa", name: "Dubai-Style Pista Kunafa", sizes: [["100g", 219], ["200g", 369]] },
  { slug: "hazelnut", name: "Hazelnut", sizes: [["100g", 229], ["200g", 369]] },
] as const;

function MiniCookiesPage() {
  const { addItem } = useCart();
  return (
    <section className="section">
      <div className="container-prose">
        <div className="text-center">
          <p className="eyebrow">Gluten-free · Less sweet · Pure butter</p>
          <h1 className="mt-3 font-display text-4xl md:text-5xl">Millet Mini Cookies</h1>
          <p className="mt-4 text-muted-foreground">No maida, no refined sugar, no palm oil, no preservatives.</p>
          <Link to="/cart" className="btn-outline mt-6">View cart</Link>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {COOKIES.map((c) => (
            <article key={c.slug} className="overflow-hidden rounded-[2rem] border border-border bg-card text-center">
              <img src={`/assets/mini-cookies/${c.slug}.jpg`} alt={`${c.name} mini cookie`} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div className="p-5">
                <h2 className="font-display text-2xl">{c.name}</h2>
                <div className="mt-4 flex justify-center gap-2">
                  {c.sizes.map(([size, price]) => (
                    <button
                      key={size}
                      type="button"
                      className="btn-outline"
                      onClick={() => {
                        addItem({ slug: `mini-cookie-${c.slug}-${size}`, name: `${c.name} Mini Cookies (${size})`, price, image: `/assets/mini-cookies/${c.slug}.jpg` });
                        toast.success(`${c.name} (${size}) added to cart`);
                      }}
                    >
                      + {size} ₹{price}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
