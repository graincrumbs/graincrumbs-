import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import { GALLERY_CATEGORIES, useGalleryItems } from "@/lib/gallery";
import { WHATSAPP_ORDER_URL } from "@/lib/whatsapp";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Our Creations — Grain Crumbs" },
      {
        name: "description",
        content:
          "A look at Grain Crumbs brownies, cakes & bentos, mini cookies, cookie tins, chocolates and gifting.",
      },
      { property: "og:title", content: "Our Creations — Grain Crumbs" },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  const { items, loading } = useGalleryItems();
  const [category, setCategory] = useState<string>("all");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Only show filter chips that actually have photos (plus "All").
  const available = useMemo(() => {
    const used = new Set(items.map((i) => i.category));
    return GALLERY_CATEGORIES.filter((c) => used.has(c.key));
  }, [items]);

  const visible = useMemo(
    () => (category === "all" ? items : items.filter((i) => i.category === category)),
    [items, category],
  );

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2 text-sm transition ${
      active
        ? "border-[color:var(--chocolate-dark)] bg-[color:var(--chocolate-dark)] text-[color:var(--cream)]"
        : "border-[color:var(--gold)]/60 bg-transparent text-[color:var(--chocolate)] hover:bg-[color:var(--cream-dark)]"
    }`;

  return (
    <section className="section">
      <div className="container-prose">
        <div className="mx-auto max-w-3xl rounded-3xl bg-[color:var(--cream-dark)]/50 p-5 md:p-8">
          <h1 className="text-center font-display text-4xl md:text-5xl">Our Creations</h1>

          {items.length > 0 && (
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => setCategory("all")} className={chip(category === "all")}>
              All
            </button>
            {available.map((c) => (
              <button key={c.key} type="button" onClick={() => setCategory(c.key)} className={chip(category === c.key)}>
                {c.label}
              </button>
            ))}
          </div>
          )}

          <div className="mt-8 grid grid-cols-2 gap-3 md:gap-4">
            {visible.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setOpenIndex(i)}
                aria-label={item.caption ? `Open photo: ${item.caption}` : "Open photo"}
                className="group aspect-[3/4] overflow-hidden rounded-2xl bg-muted"
              >
                <img
                  src={item.image_url}
                  alt={item.caption || "Grain Crumbs creation"}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </button>
            ))}
          </div>

          {!loading && items.length === 0 && (
            <p className="mt-8 text-center text-sm text-muted-foreground">New photos are coming soon.</p>
          )}
          {!loading && items.length > 0 && visible.length === 0 && (
            <p className="mt-8 text-center text-sm text-muted-foreground">No photos in this category yet.</p>
          )}

          <div className="mt-10 border-t border-[color:var(--gold)]/40 pt-8 text-center">
            <p className="font-display text-2xl">Something caught your eye?</p>
            <a href={WHATSAPP_ORDER_URL} target="_blank" rel="noreferrer" className="btn-primary mt-5 w-full sm:w-auto">
              Enquire on WhatsApp <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {openIndex !== null && (
        <GalleryLightbox
          items={visible}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onIndexChange={setOpenIndex}
        />
      )}
    </section>
  );
}
