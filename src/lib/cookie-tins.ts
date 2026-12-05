import { createFileRoute, Link } from "@tanstack/react-router";
import { Ban, Cookie, Gift, Heart, Leaf, ShieldCheck, Wheat } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { CookieTinShowcase } from "@/components/CookieTinShowcase";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";
import { BULK_DISCOUNTS, TIN_FEATURES, TIN_FOOTNOTE, TIN_IMAGE } from "@/lib/cookie-tins";

export const Route = createFileRoute("/cookie-tins")({
  head: () => ({
    meta: [
      { title: "Viral Cookie Tins — Warm, Gooey Cookie Tins | Grain Crumbs" },
      {
        name: "description",
        content:
          "Spoon-ready cookie tins baked in small batches with pure butter and real couverture chocolate. Choose Duo, Share or Gather. OG Choco Chip, Double Choco Chip, Nutella and Biscoff.",
      },
      { property: "og:title", content: "Viral Cookie Tins — Grain Crumbs" },
      {
        property: "og:description",
        content: "Warm. Gooey. Gone. Cookie tins in Duo, Share and Gather sizes.",
      },
      { property: "og:image", content: TIN_IMAGE },
    ],
  }),
  component: Page,
});

const featureIcons = [Wheat, Ban, ShieldCheck, Cookie, Leaf, Heart];

function Page() {
  const bulkHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hi Grain Crumbs! I'd like to ask about bulk Cookie Tin orders.\n\nQuantity:\nCity:\nDate needed:",
  )}`;

  return (
    <>
      <section className="border-b border-border/60 bg-[color:var(--cream-dark)]/40">
        <div className="container-prose grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">
          <Reveal>
            <Link
              to="/brownies"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--chocolate)]"
            >
              <span aria-hidden>←</span> Explore Our Brownies
            </Link>
            <span className="mt-5 inline-flex rounded-full border border-[color:var(--gold)]/60 bg-[color:var(--cream)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-[color:var(--chocolate)]">
              Now Available
            </span>
            <h1 className="mt-5 font-display text-[clamp(2.4rem,7vw,4.5rem)] leading-[1.05] tracking-tight">
              Viral Cookie Tin
              <span className="block italic text-[color:var(--chocolate)]">Spoon it. Share it.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Warm, gooey cookie in a keepsake tin. Baked in small batches with pure butter and real
              couverture chocolate. Pick Duo, Share or Gather below.
            </p>
            <a href="#cookie-tins" className="btn-primary mt-7">
              Choose your tin
            </a>
          </Reveal>
          <Reveal delay={120}>
            <img
              src={TIN_IMAGE}
              alt="Grain Crumbs cookie tin with a spoonful of melted chocolate"
              width={900}
              height={700}
              className="w-full rounded-[2rem] object-cover shadow-[var(--shadow-warm)]"
            />
          </Reveal>
        </div>
      </section>

      <CookieTinShowcase />

      <section className="section bg-[color:var(--cream-dark)]/40">
        <div className="container-prose">
          <Reveal className="text-center">
            <p className="eyebrow">What goes in</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">Made with care</h2>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TIN_FEATURES.map((f, i) => {
              const Icon = featureIcons[i] ?? Cookie;
              return (
                <div key={f.title} className="card-warm flex items-start gap-4 p-5">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-[color:var(--gold)]" />
                  <div>
                    <h3 className="font-display text-lg">{f.title}</h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">{f.note}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-6 text-center text-xs text-muted-foreground">{TIN_FOOTNOTE}</p>
        </div>
      </section>

      <section className="section">
        <div className="container-prose max-w-3xl">
          <div className="card-warm p-7 text-center md:p-10">
            <Gift className="mx-auto h-8 w-8 text-[color:var(--gold)]" />
            <h2 className="mt-3 font-display text-3xl md:text-4xl">Bulk &amp; corporate gifting</h2>
            <p className="mt-2 text-sm text-muted-foreground">Ordering for a team, an event or a festival?</p>
            <dl className="mx-auto mt-6 max-w-sm divide-y divide-border text-left">
              {BULK_DISCOUNTS.map((b) => (
                <div key={b.range} className="flex justify-between py-3">
                  <dt>{b.range}</dt>
                  <dd className="font-semibold text-[color:var(--chocolate)]">{b.off}</dd>
                </div>
              ))}
            </dl>
            <a href={bulkHref} target="_blank" rel="noopener noreferrer" className="btn-primary mt-7">
              Ask about bulk orders
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
