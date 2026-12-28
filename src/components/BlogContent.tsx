import { useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Tiny, safe renderer for blog text. It builds React elements directly
 * (no HTML injection), so pasted text can never run scripts.
 *
 * Supported:  ## Heading   ### Sub-heading   **bold**   *italic*   `code`
 *             [link text](https://...)   - bullet   1. numbered   > quote
 *             ---  (divider)   ![alt text](https://image-url)
 *             :::gallery  (photo lines)  :::   = swipe gallery
 */

type Slide = { src: string; alt: string };

function Gallery({ slides }: { slides: Slide[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const go = (dir: number) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
  };
  const arrow =
    "absolute top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-background/90 text-foreground shadow-md transition hover:bg-background disabled:opacity-0";

  return (
    <div className="relative mx-auto my-8 max-w-md" role="group" aria-label="Photo gallery">
      <div
        ref={ref}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
        }}
        className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl bg-muted/40 [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: "none" }}
      >
        {slides.map((s, n) => (
          <div key={n} className="flex w-full min-w-full max-w-full flex-none snap-center justify-center">
            <img
              src={s.src}
              alt={s.alt}
              loading={n === 0 ? "eager" : "lazy"}
              className="aspect-[4/5] w-full object-contain"
            />
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => go(-1)}
            disabled={index === 0}
            className={`${arrow} left-3`}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => go(1)}
            disabled={index >= slides.length - 1}
            className={`${arrow} right-3`}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <p className="absolute right-3 top-3 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white">
            {index + 1} / {slides.length}
          </p>
          <div className="mt-3 flex justify-center gap-1.5" aria-hidden="true">
            {slides.map((_, n) => (
              <span
                key={n}
                className={`h-1.5 rounded-full transition-all ${
                  n === index ? "w-5 bg-[color:var(--chocolate)]" : "w-1.5 bg-border"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const SAFE_LINK = /^(https?:\/\/|mailto:|tel:|\/)/i;
const SAFE_IMAGE = /^(https:\/\/|\/)/i;

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)\s]+\)|`[^`]+`)/g);
  return parts.filter((p) => p !== "").map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={key} className="rounded bg-muted px-1.5 py-0.5 text-[0.9em]">
          {part.slice(1, -1)}
        </code>
      );
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const [, label, href] = link;
      if (!SAFE_LINK.test(href)) return <span key={key}>{label}</span>;
      const external = /^https?:\/\//i.test(href);
      return (
        <a
          key={key}
          href={href}
          className="underline decoration-[color:var(--gold)] underline-offset-4 hover:text-[color:var(--chocolate)]"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {label}
        </a>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

/** With two or more photos, gather them into one swipe carousel after the 2nd paragraph. */
function placeCarousel(content: string): string {
  const isImage = (l: string) => /^!\[[^\]]*\]\([^)\s]+\)$/.test(l.trim());
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const images = lines.filter(isImage);
  if (images.length < 2) return content;
  const blocks = lines
    .filter((l) => !isImage(l) && !/^:::(\s*gallery)?$/i.test(l.trim()))
    .join("\n")
    .split(/\n\s*\n/)
    .filter((b) => b.trim());
  let paragraphs = 0;
  let at = blocks.findIndex((b) => !/^\s*(#|>|[-*] |\d+[.)] |---)/.test(b) && ++paragraphs === 2);
  at = at < 0 ? blocks.length : at + 1;
  blocks.splice(at, 0, [":::gallery", ...images, ":::"].join("\n"));
  return blocks.join("\n\n");
}

export function BlogContent({ content }: { content: string }) {
  const lines = placeCarousel(content).split("\n");
  const blocks: ReactNode[] = [];
  let para: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let quote: string[] = [];
  let gallery: Slide[] | null = null;
  let n = 0;

  const flushPara = () => {
    if (para.length) {
      const k = `p${n++}`;
      blocks.push(
        <p key={k} className="my-5 text-[1.05rem] leading-8 text-foreground/90">
          {renderInline(para.join(" "), k)}
        </p>,
      );
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      const k = `l${n++}`;
      const items = list.items.map((it, i) => (
        <li key={`${k}-${i}`} className="pl-1">
          {renderInline(it, `${k}-${i}`)}
        </li>
      ));
      blocks.push(
        list.ordered ? (
          <ol key={k} className="my-5 list-decimal space-y-2 pl-6 text-[1.05rem] leading-8">
            {items}
          </ol>
        ) : (
          <ul key={k} className="my-5 list-disc space-y-2 pl-6 text-[1.05rem] leading-8">
            {items}
          </ul>
        ),
      );
      list = null;
    }
  };
  const flushQuote = () => {
    if (quote.length) {
      const k = `q${n++}`;
      blocks.push(
        <blockquote
          key={k}
          className="my-8 border-l-2 border-[color:var(--gold)] pl-5 font-display text-xl italic leading-8 text-[color:var(--chocolate)]"
        >
          {renderInline(quote.join(" "), k)}
        </blockquote>,
      );
      quote = [];
    }
  };
  const flushGallery = () => {
    if (gallery && gallery.length) {
      blocks.push(<Gallery key={`g${n++}`} slides={gallery} />);
    }
    gallery = null;
  };
  const flushAll = () => {
    flushPara();
    flushList();
    flushQuote();
  };

  for (const raw of lines) {
    const line = raw.trim();

    // Inside a swipe gallery: collect photo lines until the closing ":::"
    if (gallery) {
      if (line === ":::") {
        flushGallery();
        continue;
      }
      const gi = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (gi && SAFE_IMAGE.test(gi[2])) gallery.push({ alt: gi[1], src: gi[2] });
      continue;
    }
    if (/^:::\s*gallery$/i.test(line)) {
      flushAll();
      gallery = [];
      continue;
    }

    if (!line) {
      flushAll();
      continue;
    }

    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      flushAll();
      const k = `h${n++}`;
      const level = h[1].length;
      blocks.push(
        level === 3 ? (
          <h3 key={k} className="mt-8 mb-2 font-display text-2xl">
            {renderInline(h[2], k)}
          </h3>
        ) : (
          <h2 key={k} className="mt-12 mb-3 font-display text-3xl md:text-4xl">
            {renderInline(h[2], k)}
          </h2>
        ),
      );
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(line)) {
      flushAll();
      blocks.push(<hr key={`hr${n++}`} className="my-10 border-border" />);
      continue;
    }

    const img = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (img) {
      flushAll();
      const [, alt, src] = img;
      if (SAFE_IMAGE.test(src)) {
        blocks.push(
          <figure key={`f${n++}`} className="my-8">
            <img
              src={src}
              alt={alt}
              loading="lazy"
              className="w-full rounded-2xl object-cover"
            />
            {alt && (
              <figcaption className="mt-2 text-center text-sm text-muted-foreground">
                {alt}
              </figcaption>
            )}
          </figure>,
        );
      }
      continue;
    }

    const q = line.match(/^>\s?(.*)$/);
    if (q) {
      flushPara();
      flushList();
      quote.push(q[1]);
      continue;
    }

    const ul = line.match(/^[-*]\s+(.*)$/);
    const ol = line.match(/^\d+[.)]\s+(.*)$/);
    if (ul || ol) {
      flushPara();
      flushQuote();
      const ordered = !!ol;
      if (list && list.ordered !== ordered) flushList();
      if (!list) list = { ordered, items: [] };
      list.items.push((ul ?? ol)![1]);
      continue;
    }

    flushList();
    flushQuote();
    para.push(line);
  }
  flushAll();
  flushGallery(); // in case the closing ::: was forgotten

  return <div>{blocks}</div>;
}
