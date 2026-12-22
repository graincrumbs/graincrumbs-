import { useState } from "react";
import { Reveal } from "@/components/Reveal";
import { FAQ_CATEGORIES } from "@/lib/faqs";
import { WHATSAPP_PLAIN_URL } from "@/lib/whatsapp";

/** "Good to know." — FAQs in topic tabs. Edit the questions in src/lib/faqs.ts. */
export function FaqSection() {
  const [activeId, setActiveId] = useState(FAQ_CATEGORIES[0].id);
  const active = FAQ_CATEGORIES.find((c) => c.id === activeId) ?? FAQ_CATEGORIES[0];

  return (
    <section className="section bg-[color:var(--cream-dark)]/40">
      <div className="container-prose grid gap-12 md:grid-cols-[1fr_1.6fr]">
        <Reveal>
          <p className="eyebrow">Questions</p>
          <h2 className="mt-3 font-display text-4xl md:text-5xl">Good to know.</h2>
          <p className="mt-4 text-muted-foreground">
            Anything else? Message us on{" "}
            <a href={WHATSAPP_PLAIN_URL} target="_blank" rel="noreferrer" className="underline-link text-foreground">
              WhatsApp
            </a>
            .
          </p>
        </Reveal>

        <Reveal delay={120}>
          <div role="tablist" aria-label="FAQ topics" className="flex flex-wrap gap-2">
            {FAQ_CATEGORIES.map((c) => {
              const on = c.id === active.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  id={`faq-tab-${c.id}`}
                  aria-selected={on}
                  aria-controls="faq-panel"
                  title={c.title}
                  onClick={() => setActiveId(c.id)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    on
                      ? "border-[color:var(--chocolate-dark)] bg-[color:var(--chocolate-dark)] text-[color:var(--cream)]"
                      : "border-border bg-transparent hover:border-[color:var(--chocolate)]"
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          <ul
            key={active.id}
            id="faq-panel"
            role="tabpanel"
            aria-labelledby={`faq-tab-${active.id}`}
            className="mt-6 divide-y divide-border/70"
          >
            {active.items.map((f) => (
              <li key={f.q}>
                <details className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6">
                    <span className="font-display text-lg md:text-xl">{f.q}</span>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border text-lg transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground md:text-base">{f.a}</p>
                </details>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
