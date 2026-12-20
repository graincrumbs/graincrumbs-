import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useGalleryItems, type GalleryItem } from "@/lib/gallery";

/** Pick up to `n` photos, one from each category first, so the collage looks varied. */
function pickVariety(items: GalleryItem[], n: number): GalleryItem[] {
  const seen = new Set<string>();
  const picked: GalleryItem[] = [];
  for (const it of items) {
    if (!seen.has(it.category)) {
      seen.add(it.category);
      picked.push(it);
    }
  }
  for (const it of items) {
    if (picked.length >= n) break;
    if (!picked.includes(it)) picked.push(it);
  }
  return picked.slice(0, n);
}

/** Homepage section: a collage of recent creations. The whole block opens the gallery. */
export function GalleryTeaser() {
  const { items, loading } = useGalleryItems();
  const tiles = pickVariety(items, 6);
  // Only photos added from the admin page are shown; no photos = no section.
  if (loading || tiles.length === 0) return null;
  const mosaic = tiles.length >= 6;

  return (
    <section className="section bg-[color:var(--cream-dark)]/40">
      <div className="container-prose">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">From our bakehouse</p>
          <h2 className="mt-3 font-display text-4xl md:text-5xl">
            A glimpse of our <span className="italic text-[color:var(--chocolate)]">creations.</span>
          </h2>
        </Reveal>

        <Reveal delay={150} className="mx-auto mt-10 max-w-3xl">
          <Link
            to="/gallery"
            aria-label="Explore our gallery"
            className="group block rounded-3xl border border-border bg-card p-3 shadow-sm transition hover:shadow-md md:p-5"
          >
            <div className={`grid gap-2 md:gap-3 ${mosaic ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-3"}`}>
              {tiles.map((t, i) => (
                <div
                  key={t.id}
                  className={`overflow-hidden rounded-2xl bg-muted ${mosaic && i === 0 ? "col-span-2 row-span-2" : ""}`}
                >
                  <img
                    src={t.image_url}
                    alt={t.caption || "Grain Crumbs creation"}
                    loading="lazy"
                    className="aspect-square h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </div>
              ))}
            </div>
            <p className="mt-5 flex items-center justify-center gap-2 pb-1 text-sm font-medium text-[color:var(--chocolate)] group-hover:text-[color:var(--gold)]">
              Explore Our Gallery <ArrowRight className="h-4 w-4" />
            </p>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
