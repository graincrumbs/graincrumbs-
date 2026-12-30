import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useLiveProducts, type Product } from "@/lib/use-products";
import { Reveal } from "@/components/Reveal";
import { WHATSAPP_PLAIN_URL } from "@/lib/whatsapp";
import { useMenuItems } from "@/lib/use-menu-items";
import { useCart } from "@/lib/cart-context";
import { toast } from "sonner";
import { CartBar, MenuCard, Stepper } from "@/components/MenuGrid";

export const Route = createFileRoute("/brownies")({
  head: () => ({
    meta: [
      { title: "Brownies — Grain Crumbs" },
      { name: "description", content: "Six signature millet brownie flavours, baked fresh in Pune. Made with jaggery and couverture chocolate." },
      { property: "og:title", content: "Brownies — Grain Crumbs" },
      { property: "og:description", content: "Explore our six signature millet brownie flavours." },
    ],
  }),
  component: BrowniesPage,
  validateSearch: (s: Record<string, unknown>): { flavour?: string } =>
    typeof s.flavour === "string" ? { flavour: s.flavour } : {},
});

const photoTreatment = "h-full w-full object-cover saturate-[0.92] contrast-[1.05] brightness-[0.98]";

const TASTING_PRICE = 449;
const TASTING_WAS = 626; // the four costliest flavours: 179 + 159 + 149 + 139
const TASTING_SIZE = 4;

function TastingBox({ flavours }: { flavours: Product[] }) {
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [picked, setPicked] = useState<string[]>([]);
  const saved = useMenuItems()["tasting-box"];
  const price = saved?.price ?? TASTING_PRICE;
  const was = saved?.price2 ?? TASTING_WAS;
  const chosen = flavours.filter((f) => picked.includes(f.slug));
  const ready = chosen.length === TASTING_SIZE;

  const toggle = (slug: string) =>
    setPicked((p) => (p.includes(slug) ? p.filter((x) => x !== slug) : [...p, slug]));

  const add = () => {
    addItem({
      slug: `tasting-box-${chosen.map((f) => f.slug).sort().join("-")}`,
      name: `Tasting Box: ${chosen.map((f) => f.name).join(", ")}`,
      price,
      image: chosen[0].image,
    });
    setPicked([]);
    toast.success("Tasting Box added to cart", {
      action: { label: "View cart", onClick: () => navigate({ to: "/cart" }) },
    });
  };

  return (
    <Reveal className="mt-20">
      <div id="tasting-box" className="mx-auto max-w-3xl scroll-mt-24 rounded-[2rem] bg-card px-5 py-10 text-center ring-1 ring-[color:var(--gold)]/25 shadow-[0_24px_60px_-28px_rgba(60,30,10,0.38)] md:px-12">
        <p className="eyebrow">Tasting Box</p>
        <p className="mx-auto mt-4 max-w-xl font-display text-2xl leading-snug md:text-3xl">
          Can’t choose one? Try any 4 distinct brownie flavours — no repeats — in one Tasting Box —{" "}
          <span className="text-[color:var(--chocolate)]">₹{price}</span> instead of up to{" "}
          <s className="text-muted-foreground">₹{was}</s>.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {flavours.map((f) => {
            const on = picked.includes(f.slug);
            return (
              <button
                key={f.slug}
                type="button"
                aria-pressed={on}
                disabled={!on && picked.length >= TASTING_SIZE}
                onClick={() => toggle(f.slug)}
                className={`rounded-full border px-4 py-2 text-sm transition disabled:opacity-40 ${
                  on
                    ? "border-[color:var(--chocolate-dark)] bg-[color:var(--chocolate-dark)] text-[color:var(--cream)]"
                    : "border-[color:var(--gold)]/40 hover:border-[color:var(--gold)]"
                }`}
              >
                {f.name.replace(/( Filling)? Brownie$/, "")}
              </button>
            );
          })}
        </div>
        <p className="mt-5 text-sm italic text-muted-foreground" aria-live="polite">
          {chosen.length} of {TASTING_SIZE} flavours chosen
        </p>
        <button type="button" onClick={add} disabled={!ready} className="btn-primary mt-4 w-full justify-center disabled:opacity-50 sm:w-auto">
          Add Tasting Box to cart
        </button>
      </div>
    </Reveal>
  );
}

function BrowniesPage() {
  const { addItem, items, updateQuantity } = useCart();
  const navigate = useNavigate();
  const { products: flavours } = useLiveProducts();
  const { flavour: openSlug } = Route.useSearch();
  const openIndex = flavours.findIndex((f) => f.slug === openSlug);

  // All cart lines of one flavour, with or without add-ons.
  const linesFor = (slug: string) => items.filter((x) => x.slug === slug || x.slug.startsWith(`${slug}--`));

  // Track premium topping selection independently per flavour slug
  const [premiumToppings, setPremiumToppings] = useState<Record<string, boolean>>({});
  // Track vegan / monk fruit sweetener add-ons independently per flavour slug
  const [veganOption, setVeganOption] = useState<Record<string, boolean>>({});
  const [monkFruitOption, setMonkFruitOption] = useState<Record<string, boolean>>({});

  const ADDON_PRICE = 99;

  const scrollToFirstFlavour = () => {
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleAddToCart = (f: Product) => {
    const hasPremium = premiumToppings[f.slug] ?? false;
    const hasVegan = veganOption[f.slug] ?? false;
    const hasMonkFruit = monkFruitOption[f.slug] ?? false;
    const premiumLabel = f.premiumToppingLabel;

    const extraLabels: string[] = [];
    if (hasPremium) extraLabels.push(premiumLabel);
    if (hasVegan) extraLabels.push("Vegan");
    if (hasMonkFruit) extraLabels.push("100% Monk Fruit Sweetener");

    const extraPrice =
      (hasPremium ? f.premiumToppingPrice : 0) +
      (hasVegan ? ADDON_PRICE : 0) +
      (hasMonkFruit ? ADDON_PRICE : 0);

    addItem({
      slug: [f.slug, hasPremium && "premium", hasVegan && "vegan", hasMonkFruit && "monk"].filter(Boolean).join("--"),
      name: extraLabels.length ? `${f.name} + ${extraLabels.join(" + ")}` : f.name,
      price: f.price + extraPrice,
      image: f.image,
    });
    toast.success(`${f.name} added to cart`, {
      action: {
        label: "View cart",
        onClick: () => navigate({ to: "/cart" }),
      },
    });
  };

  // Full product view of one flavour.
  const renderDetail = (f: Product, i: number) => {
              const hasPremium = premiumToppings[f.slug] ?? false;
              const hasVegan = veganOption[f.slug] ?? false;
              const hasMonkFruit = monkFruitOption[f.slug] ?? false;
              const extraPrice =
                (hasPremium ? f.premiumToppingPrice : 0) +
                (hasVegan ? ADDON_PRICE : 0) +
                (hasMonkFruit ? ADDON_PRICE : 0);
              const displayPrice = f.price + extraPrice;
              const hasAnyAddon = hasPremium || hasVegan || hasMonkFruit;

              return (
                <Reveal>
                  <article id={f.slug} className={`grid items-center gap-8 scroll-mt-24 md:grid-cols-2 ${i % 2 ? "md:[&>div:first-child]:order-2" : ""}`}>
                    <div className="relative overflow-hidden rounded-[2rem] ring-1 ring-[color:var(--gold)]/25 shadow-[0_24px_60px_-28px_rgba(60,30,10,0.38)]">
                      <img
                        src={f.image}
                        alt={f.name}
                        loading="lazy"
                        width={1024}
                        height={1280}
                        className={photoTreatment}
                      />
                    </div>
                    <div>
                      <p className="eyebrow">{`0${i + 1}`}</p>
                      <h3 className="mt-3 font-display text-4xl md:text-5xl">{f.name}</h3>
                      <div className="mt-3 flex flex-wrap items-baseline gap-3">
                        <p className="italic text-[color:var(--gold)]">{f.tagline}</p>
                        <span className="font-display text-2xl text-[color:var(--chocolate)]">
                          ₹{displayPrice}
                          {hasAnyAddon && (
                            <span className="ml-2 text-base font-normal text-muted-foreground line-through">₹{f.price}</span>
                          )}
                        </span>
                      </div>
                      <p className="mt-5 max-w-md text-muted-foreground">{f.description}</p>
                      <ul className="mt-6 flex flex-wrap gap-2">
                        {f.notes.map((n) => (
                          <li key={n} className="rounded-full border border-border bg-card px-3 py-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                            {n}
                          </li>
                        ))}
                      </ul>

                      {/* Premium Chocolate Toppings add-on */}
                      <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl border border-[color:var(--gold)]/30 bg-[color:var(--cream-dark)]/40 px-4 py-3 text-sm transition hover:border-[color:var(--gold)]/70 hover:bg-[color:var(--cream-dark)]/70">
                        <input
                          type="checkbox"
                          checked={hasPremium}
                          onChange={(e) =>
                            setPremiumToppings((prev) => ({ ...prev, [f.slug]: e.target.checked }))
                          }
                          className="mt-0.5 h-4 w-4 shrink-0 rounded border-input accent-[color:var(--chocolate-dark)]"
                        />
                        <span>
                          <span className="font-medium text-foreground">{f.premiumToppingLabel}</span>
                          <span className="ml-2 font-semibold text-[color:var(--gold)]">+₹{f.premiumToppingPrice}</span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">Available at an additional ₹{f.premiumToppingPrice} per order</span>
                        </span>
                      </label>

                      {/* Vegan option add-on */}
                      <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-[color:var(--gold)]/30 bg-[color:var(--cream-dark)]/40 px-4 py-3 text-sm transition hover:border-[color:var(--gold)]/70 hover:bg-[color:var(--cream-dark)]/70">
                        <input
                          type="checkbox"
                          checked={hasVegan}
                          onChange={(e) =>
                            setVeganOption((prev) => ({ ...prev, [f.slug]: e.target.checked }))
                          }
                          className="mt-0.5 h-4 w-4 shrink-0 rounded border-input accent-[color:var(--chocolate-dark)]"
                        />
                        <span>
                          <span className="font-medium text-foreground">Vegan option</span>
                          <span className="ml-2 font-semibold text-[color:var(--gold)]">+₹{ADDON_PRICE}</span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">Vegan option available for an additional ₹{ADDON_PRICE}</span>
                        </span>
                      </label>

                      {/* 100% Monk Fruit sweetener option add-on */}
                      <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-xl border border-[color:var(--gold)]/30 bg-[color:var(--cream-dark)]/40 px-4 py-3 text-sm transition hover:border-[color:var(--gold)]/70 hover:bg-[color:var(--cream-dark)]/70">
                        <input
                          type="checkbox"
                          checked={hasMonkFruit}
                          onChange={(e) =>
                            setMonkFruitOption((prev) => ({ ...prev, [f.slug]: e.target.checked }))
                          }
                          className="mt-0.5 h-4 w-4 shrink-0 rounded border-input accent-[color:var(--chocolate-dark)]"
                        />
                        <span>
                          <span className="font-medium text-foreground">100% Monk Fruit sweetener option</span>
                          <span className="ml-2 font-semibold text-[color:var(--gold)]">+₹{ADDON_PRICE}</span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">100% Monk Fruit sweetener option available for an additional ₹{ADDON_PRICE}</span>
                        </span>
                      </label>

                      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleAddToCart(f)}
                          className="btn-primary w-full sm:w-auto"
                        >
                          Add to cart
                        </button>
                        <Link to="/cart" className="btn-outline w-full sm:w-auto">View cart</Link>
                        <a href={WHATSAPP_PLAIN_URL} target="_blank" rel="noreferrer" className="btn-outline w-full sm:w-auto">Ask on WhatsApp</a>
                      </div>
                    </div>
                  </article>
                </Reveal>
    );
  };

  const openFlavour = flavours[openIndex];
  if (openFlavour) {
    return (
      <section className="section bg-[color:var(--cream-dark)]/40">
        <div className="container-prose">
          <Link to="/brownies" search={{}} hash="menu" className="btn-outline mb-6">← All brownies</Link>
          {renderDetail(openFlavour, openIndex)}
        </div>
        <CartBar />
      </section>
    );
  }

  return (
    <>
      <CartBar />
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border/60 bg-[color:var(--cream-dark)]/40">
        <div className="container-prose relative grid items-center gap-10 py-16 md:grid-cols-[1.05fr_1fr] md:py-24">
          <Reveal>
            <p className="divider-gold eyebrow">Brownies</p>
            <h1 className="mt-5 font-display text-5xl leading-[1.05] md:text-6xl">
              Brownies that taste like
              <span className="block italic text-[color:var(--chocolate)]">a little ceremony.</span>
            </h1>
            <p className="mt-6 max-w-xl text-muted-foreground">
              Six signature flavours, all built on our millet-and-jaggery base. Baked to order, hand-finished, and never mass produced — without a grain of maida.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={scrollToFirstFlavour} className="btn-primary">
                Order Brownies
              </button>
              <a href={WHATSAPP_PLAIN_URL} target="_blank" rel="noreferrer" className="btn-outline">Chat on WhatsApp</a>
              <a href="#menu" className="btn-outline">View Menu &amp; Pricing</a>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <div className="relative overflow-hidden rounded-[2rem] ring-1 ring-[color:var(--gold)]/25 shadow-[0_24px_60px_-28px_rgba(60,30,10,0.42)]">
              <img
                src="/assets/grain-crumbs/hero-premium.png"
                alt="Grain Crumbs signature millet brownies"
                width={1200}
                height={1500}
                className={`${photoTreatment} aspect-[4/5]`}
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* MENU */}
      <section id="menu" className="section bg-[color:var(--cream-dark)]/40">
        <div className="container-prose">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Menu &amp; pricing</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">The signature six.</h2>
            <p className="mt-4 text-muted-foreground">Tap a flavour for details and add-ons. All brownies are baked fresh to order in Pune. Minimum order quantities apply to filled flavours.</p>
          </Reveal>

          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-6">
            {flavours.map((f) => {
              const lines = linesFor(f.slug);
              return (
                <MenuCard
                  key={f.slug}
                  id={f.slug}
                  image={f.image}
                  name={f.name.replace(/ Brownie$/, "")}
                  price={`₹${f.price} / pc`}
                  onOpen={() => navigate({ to: "/brownies", search: { flavour: f.slug } })}
                >
                  <Stepper
                    name={f.name}
                    count={lines.reduce((n, x) => n + x.quantity, 0)}
                    onAdd={() => addItem({ slug: f.slug, name: f.name, price: f.price, image: f.image })}
                    onRemove={() => {
                      const line = lines.find((x) => x.slug === f.slug) ?? lines[lines.length - 1];
                      if (line) updateQuantity(line.slug, line.quantity - 1);
                    }}
                  />
                </MenuCard>
              );
            })}
          </div>

          <TastingBox flavours={flavours} />
        </div>
      </section>
    </>
  );
}
