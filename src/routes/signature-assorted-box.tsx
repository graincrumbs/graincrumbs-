import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Phone, ShoppingBag, Sparkles } from "lucide-react";
import { useMenuItems } from "@/lib/use-menu-items";
import { useCart } from "@/lib/cart-context";
import giftBoxImg from "@/assets/assorted-box.jpg";

const logo = "/assets/grain-crumbs/logo-premium.png";

// ─────────────────────────────────────────────────────────────
// EDIT THESE LINES ONLY when you need to change price /
// Zomato link / product photo for this page.
// ─────────────────────────────────────────────────────────────
const PRODUCT_PRICE = 749; // Box of 6 (also used for link previews)
const BOXES = [
  { pieces: 4, price: 449, slug: "signature-assorted-box-4" },
  { pieces: 6, price: PRODUCT_PRICE, slug: "signature-assorted-box" },
];
const FAQS = [
  ["What is included in the assorted box?", "4 or 6 assorted New York-style brownies, each finished with hand-piped couverture chocolate ganache."],
  ["Can I request a specific piping theme?", "Yes. Message us on WhatsApp with your theme or occasion."],
  ["How early should I place my order?", "Please message us on WhatsApp with your date and we will confirm availability."],
];
const ZOMATO_URL: string | null = "https://www.zomato.com/pune/grain-crumbs-kharadi";
const PRODUCT_IMAGE = giftBoxImg;

// Instagram/Meta's crawler needs a FULL absolute https:// image URL — a
// relative/bundled path (like the imported giftBoxImg above) will not be
// recognised. Make sure this file actually exists at this exact URL on
// the live site.
const SITE_URL = "https://graincrumbs.com";
const PRODUCT_PAGE_URL = `${SITE_URL}/signature-assorted-box`;
// giftBoxImg (imported above) is a bundled asset — Vite turns it into a
// path like "/assets/signature-assorted-box-XXXXXX.png" at build time, so
// we can't hardcode the filename. Just prefix it with the site URL to get
// a full absolute https:// link, which is what Instagram requires.
const PRODUCT_IMAGE_ABSOLUTE = new URL(PRODUCT_IMAGE, SITE_URL).toString();
// ─────────────────────────────────────────────────────────────

// Official Zomato mark (via simple-icons, MIT-licensed), used for the
// "We're live on Zomato" badge at the bottom of the page.
function ZomatoLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M19.615 9.45l-1.258.473-.167.71-.446.021-.115.978h.408l-.211 1.51c-.131.939.036 1.381.865 1.381.488 0 .91-.175 1.135-.297l.145-.9c-.167.083-.436.19-.618.19-.247 0-.276-.13-.225-.488l.189-1.396h.843c.03-.206.131-.877.16-1h-.865zm-3.779 1.002c-.115.002-.236.01-.361.026a3.592 3.592 0 0 0-1.347.432l.26.789c.269-.15.615-.28.978-.326.538-.066.757.1.79.375.014.109.004.199-.005.289l-.014.056a3.46 3.46 0 0 0-1.097-.036c-.518.063-.943.273-1.204.6a1.324 1.324 0 0 0-.225 1.034c.127.583.553.84 1.199.76.45-.055.812-.27 1.076-.63a2.665 2.665 0 0 1-.03.304 1.74 1.74 0 0 1-.072.29l1.244.001a3.657 3.657 0 0 1-.001-.365c.036-.459.118-1.143.247-2.051a2.397 2.397 0 0 0-.002-.59c-.08-.644-.628-.969-1.436-.958zm6.536.063c-1.194 0-2.107 1.067-2.107 2.342 0 .959.552 1.693 1.628 1.693 1.2 0 2.107-1.067 2.107-2.35 0-.95-.538-1.685-1.628-1.685zm-11.777.041c-.538 0-1.12.465-1.52 1.236.102-.504.08-1.076.051-1.198a8.964 8.964 0 0 1-1.287.122 6.9 6.9 0 0 1-.073 1.243l-.167 1.145c-.066.45-.138.969-.211 1.297h1.353c.007-.199.058-.511.094-.786l.116-.786c.095-.511.502-1.114.815-1.114.182 0 .175.176.124.504l-.131.885c-.066.45-.138.969-.211 1.297h1.367c.008-.199.051-.512.088-.786l.116-.786c.094-.512.502-1.114.814-1.114.182 0 .175.168.146.396l-.327 2.29H13l.438-2.609c.095-.649.044-1.236-.676-1.236-.523 0-1.09.443-1.49 1.182.087-.61.036-1.182-.677-1.182zm-4.88.008c-1.177 0-2.08 1.053-2.08 2.312 0 .946.546 1.67 1.608 1.67 1.185 0 2.08-1.052 2.08-2.319 0-.938-.531-1.663-1.607-1.663zm-5.126.091c-.05.39-.102.778-.175 1.13.328-.008.619-.016 1.411-.016l-1.81 1.96-.015.703c.444-.03.997-.039 1.63-.039.566 0 1.134.008 1.497.039.065-.458.13-.763.21-1.137-.275.015-.755.023-1.512.023l1.81-1.969.023-.694c-.437.023-.83.03-1.52.03-.749 0-.975-.007-1.549-.03zm4.988.927c.255 0 .408.228.408.701 0 .687-.276 1.251-.626 1.251-.261 0-.414-.236-.414-.702 0-.694.283-1.25.632-1.25zm16.629 0c.254 0 .407.228.407.701 0 .687-.276 1.251-.625 1.251-.262 0-.415-.236-.415-.702 0-.694.284-1.25.633-1.25zM15.51 12.64c.206-.003.403.024.55.058l-.013.118c-.075.44-.39.881-.848.938-.31.037-.578-.148-.608-.39a.538.538 0 0 1 .114-.41c.117-.159.336-.268.599-.3.069-.009.138-.013.206-.014Z" />
    </svg>
  );
}

export const Route = createFileRoute("/signature-assorted-box")({
  head: () => ({
    meta: [
      { title: "Signature Assorted Box — Box of 4 or 6 — Grain Crumbs" },
      {
        name: "description",
        content:
          "Grain Crumbs Signature Assorted Box — Box of 4 (₹449) or 6 (₹749), beautifully gift-wrapped. Order directly on WhatsApp or Zomato.",
      },
      // ── Open Graph (required for Instagram/Facebook "Add products") ──
      { property: "og:type", content: "product" },
      { property: "og:title", content: "Signature Assorted Box — Grain Crumbs" },
      {
        property: "og:description",
        content: "Assorted brownies in a signature gift box. ₹449 for 4, ₹749 for 6.",
      },
      { property: "og:image", content: PRODUCT_IMAGE_ABSOLUTE },
      { property: "og:image:secure_url", content: PRODUCT_IMAGE_ABSOLUTE },
      { property: "og:url", content: PRODUCT_PAGE_URL },
      { property: "og:site_name", content: "Grain Crumbs" },
      { property: "product:price:amount", content: String(PRODUCT_PRICE) },
      { property: "product:price:currency", content: "INR" },
      { property: "product:availability", content: "in stock" },
      // ── Twitter Card (Instagram/Meta also checks these) ──
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Signature Assorted Box — Grain Crumbs" },
      {
        name: "twitter:description",
        content: "Assorted brownies in a signature gift box. ₹449 for 4, ₹749 for 6.",
      },
      { name: "twitter:image", content: PRODUCT_IMAGE_ABSOLUTE },
    ],
    links: [{ rel: "canonical", href: PRODUCT_PAGE_URL }],
    // ── Product JSON-LD (Schema.org) — this is the #1 thing Instagram's
    // crawler looks for to recognise a page as a single purchasable product.
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          name: "Signature Assorted Box",
          image: [PRODUCT_IMAGE_ABSOLUTE],
          description:
            "Grain Crumbs Signature Assorted Box — Assorted brownies in a box of 4 or 6, beautifully gift-wrapped.",
          brand: { "@type": "Brand", name: "Grain Crumbs" },
          sku: "signature-assorted-box",
          offers: {
            "@type": "Offer",
            url: PRODUCT_PAGE_URL,
            priceCurrency: "INR",
            price: String(PRODUCT_PRICE),
            availability: "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
          },
        }),
      },
    ],
  }),
  component: SignatureAssortedBoxPage,
});

function SignatureAssortedBoxPage() {
  const { addItem, itemCount } = useCart();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(0);
  const saved = useMenuItems()["assorted-box"];
  const boxes = BOXES.map((b, i) => ({ ...b, price: (i === 0 ? saved?.price : saved?.price2) ?? b.price }));
  const photo = saved?.image_url || PRODUCT_IMAGE;
  const box = boxes[selected];

  const handleAddToCart = () => {
    const name = `Signature Assorted Box (${box.pieces} Piece)`;
    addItem({ slug: box.slug, name, price: box.price, image: photo });
    toast.success(`${name} added to cart`, {
      action: { label: "View cart", onClick: () => navigate({ to: "/cart" }) },
    });
  };

  const enquiry = encodeURIComponent(
    "Hi Grain Crumbs! I'd like customised ganache piping on a Signature Assorted Box.",
  );

  return (
    <>
      {/* Minimal top bar — logo, back arrow, and cart only. No site
          navigation, so this stays a true single-product page (no way
          to browse other products). */}
      <header className="border-b border-border/60 bg-background/95">
        <div className="container-prose flex h-20 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              aria-label="Back to home"
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <img src={logo} alt="Grain Crumbs" width={48} height={48} className="h-12 w-12 rounded-full object-contain" />
            <span className="font-display text-lg tracking-wide">Grain Crumbs</span>
          </div>
          <Link
            to="/cart"
            aria-label="View cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[color:var(--chocolate)] px-1 text-[10px] font-semibold leading-none text-white">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </header>

    <section className="section">
      <div className="container-prose">
        <div className="mx-auto max-w-xl">
          <div className="text-center">
            <h1 className="font-display text-4xl md:text-5xl">Signature Assorted Brownies</h1>
            <p className="mt-2 font-display text-xl italic">Little works of chocolate art.</p>
            <p className="mt-3 text-muted-foreground">
              An assortment of New York-style brownies, individually finished with hand-piped couverture chocolate ganache.
            </p>
            <p className="mt-3 text-sm font-medium">Gluten-Free · Jaggery-Sweetened · Eggless</p>
          </div>

          <div className="mt-8 overflow-hidden rounded-3xl border border-[color:var(--gold)]/50 bg-card text-center">
            <img src={photo} alt="Grain Crumbs Signature Assorted Box" width={740} height={435} className="w-full" />
            <div className="p-5">
              <h2 className="font-display text-3xl">Signature Assorted Box</h2>
              <p className="mt-1 text-sm text-muted-foreground">Handcrafted, decorative brownies for celebrations and gifting.</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {boxes.map((b, i) => (
                  <button
                    key={b.pieces}
                    type="button"
                    aria-pressed={selected === i}
                    onClick={() => setSelected(i)}
                    className={`rounded-xl border p-3 ${selected === i ? "border-[color:var(--chocolate-dark)] ring-2 ring-[color:var(--chocolate-dark)]" : "border-[color:var(--gold)]/50"}`}
                  >
                    <span className="block font-display text-lg">Box of {b.pieces}</span>
                    <span className="block text-3xl font-bold">₹{b.price}</span>
                    <span className="block text-xs text-muted-foreground">{b.pieces} assorted brownies</span>
                  </button>
                ))}
              </div>
              <button type="button" onClick={handleAddToCart} className="btn-primary mt-4 w-full justify-center">
                Add to cart
              </button>
              <p className="mt-3 text-xs italic text-muted-foreground">Flavours and ganache designs may vary.</p>
            </div>
          </div>

          <div className="mt-5 rounded-3xl border border-[color:var(--gold)]/50 p-5">
            <h2 className="font-display text-2xl">Make it personal.</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Have a specific theme or occasion in mind? Contact us for customised ganache piping.
            </p>
            <a href={`https://wa.me/918208257574?text=${enquiry}`} target="_blank" rel="noreferrer" className="btn-outline mt-4 w-full justify-center">
              Enquire on WhatsApp →
            </a>
          </div>

          <h2 className="mt-8 font-display text-2xl">Good to know.</h2>
          {FAQS.map(([q, a]) => (
            <details key={q} className="mt-2 rounded-xl border border-[color:var(--gold)]/50 px-4 py-3">
              <summary className="cursor-pointer font-medium">{q}</summary>
              <p className="mt-2 text-sm text-muted-foreground">{a}</p>
            </details>
          ))}

            {/* ZOMATO */}
            <div className="mt-10 border-t border-border/60 pt-6">
              <p className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Sparkles className="h-4 w-4 text-[color:var(--gold)]" />
                We're also live on Zomato
              </p>
              {ZOMATO_URL ? (
                <a
                  href={ZOMATO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#E23744] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
                >
                  <ZomatoLogo className="h-5 w-5" />
                  Order on Zomato
                </a>
              ) : (
                <span
                  title="Add the real Zomato link in signature-assorted-box.tsx (ZOMATO_URL) to activate this button"
                  className="inline-flex cursor-not-allowed items-center gap-2 rounded-full bg-[#E23744]/60 px-5 py-2.5 text-sm font-semibold text-white/90"
                >
                  <ZomatoLogo className="h-5 w-5" />
                  Order on Zomato
                </span>
              )}
            </div>
        </div>
      </div>
    </section>

      {/* Minimal footer — contact + copyright only, no links to other
          products/pages, keeping this a true single-product page. */}
      <footer className="mt-8 border-t border-border/70 bg-[color:var(--cream-dark)] py-8">
        <div className="container-prose flex flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
          <a href="tel:+918208257574" className="flex items-center gap-2 hover:text-foreground">
            <Phone className="h-4 w-4" /> +91 82082 57574
          </a>
          <p className="text-xs">© 2026 Grain Crumbs. All Rights Reserved.</p>
        </div>
      </footer>
    </>
  );
}
