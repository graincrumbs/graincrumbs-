import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Check, ShoppingBag } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useCart } from "@/lib/cart-context";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";
import { useCookieTins } from "@/lib/use-cookie-tins";
import {
  TIN_IMAGE,
  TIN_PROMISES,
  TIN_SIZES,
  formatPrice,
  type CookieTin,
  type TinSize,
} from "@/lib/cookie-tins";

/**
 * Viral Cookie Tin section. Pick Duo / Share / Gather and every price updates.
 * `showLink` adds a "See the full Cookie Tin page" link (used on the home page).
 */
export function CookieTinShowcase({ showLink = false }: { showLink?: boolean }) {
  const [size, setSize] = useState<TinSize>("duo");
  const { tins, ready } = useCookieTins();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const current = TIN_SIZES.find((s) => s.key === size)!;

  const add = (tin: CookieTin) => {
    addItem({
      slug: `cookie-tin-${tin.slug}-${size}`,
      name: `${tin.name} Cookie Tin (${current.label})`,
      price: tin.prices[size],
      image: TIN_IMAGE,
    });
    toast.success(`${tin.name} (${current.label}) added to cart`, {
      action: { label: "View cart", onClick: () => navigate({ to: "/cart" }) },
    });
  };

  const whatsappHref = (tin: CookieTin) =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Hi Grain Crumbs! I'd like to order the ${tin.name} Cookie Tin (${current.label}) for ${formatPrice(tin.prices[size])}.\n\nQuantity:\nDelivery address:\nDate needed:`,
    )}`;

  return (
    <section id="cookie-tins" className="section scroll-mt-24">
      <div className="container-prose">
        <Reveal>
          <div className="flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.22em]">
            <span className="text-[color:var(--chocolate)]">Viral Cookie Tin</span>
            <span className="text-muted-foreground">Mindfully made</span>
          </div>
          <h2 className="mt-5 font-display text-[clamp(3rem,10vw,6.5rem)] font-black leading-[0.95] tracking-tight text-[color:var(--chocolate-dark)]">
            Warm.
            <br />
            Gooey.
            <br />
            Gone.
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
            Spoon-ready cookie tins, baked in small batches. Warm it for 20 seconds, then dig in.
          </p>
        </Reveal>

        {/* Size picker: changes every price below */}
        <div className="mt-10">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            Pick your size
          </p>
          <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Cookie tin size">
            {TIN_SIZES.map((s) => {
              const active = s.key === size;
              return (
                <button
                  key={s.key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSize(s.key)}
                  className={`rounded-2xl border px-5 py-4 text-left transition ${
                    active
                      ? "border-[color:var(--chocolate-dark)] bg-[color:var(--chocolate-dark)] text-[color:var(--cream)]"
                      : "border-[color:var(--chocolate-dark)]/70 bg-transparent text-[color:var(--chocolate-dark)] hover:bg-[color:var(--cream-dark)]/60"
                  }`}
                >
                  <span className="block font-display text-xl font-semibold">{s.label}</span>
                  <span className={`mt-0.5 block text-sm ${active ? "opacity-90" : "text-muted-foreground"}`}>
                    {s.serves}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Flavours */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {tins.map((tin) => (
            <div key={tin.slug} className="flex flex-col rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-border md:p-7">
              <h3 className="font-display text-2xl font-semibold text-[color:var(--chocolate-dark)] md:text-3xl">
                {tin.name}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{tin.blurb}</p>
              <p className="mt-4 font-display text-2xl font-bold text-[color:var(--chocolate)]" aria-live="polite">
                {ready ? (
                  <>
                    {size === "duo" && <span className="mr-1.5 text-base font-semibold">from</span>}
                    {formatPrice(tin.prices[size])}
                  </>
                ) : (
                  <span className="text-muted-foreground">…</span>
                )}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button type="button" onClick={() => add(tin)} disabled={!ready} className="btn-primary px-5 py-2.5 text-xs disabled:opacity-60">
                  <ShoppingBag className="h-4 w-4" /> Add to cart
                </button>
                <a
                  href={whatsappHref(tin)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline px-5 py-2.5 text-xs"
                >
                  Order on WhatsApp
                </a>
              </div>
            </div>
          ))}
        </div>

        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-sm font-semibold text-[color:var(--chocolate-dark)]">
          {TIN_PROMISES.map((p) => (
            <li key={p} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[color:var(--gold)]" /> {p}
            </li>
          ))}
        </ul>

        {showLink && (
          <Link to="/cookie-tins" className="btn-outline mt-8">
            See everything about our Cookie Tins
          </Link>
        )}
      </div>
    </section>
  );
}
