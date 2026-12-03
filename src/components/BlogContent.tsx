import type { ReactNode } from "react";

/**
 * Tiny, safe renderer for blog text. It builds React elements directly
 * (no HTML injection), so pasted text can never run scripts.
 *
 * Supported:  ## Heading   ### Sub-heading   **bold**   *italic*   `code`
 *             [link text](https://...)   - bullet   1. numbered   > quote
 *             ---  (divider)   ![alt text](https://image-url)
 */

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

export function BlogContent({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let para: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let quote: string[] = [];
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
  const flushAll = () => {
    flushPara();
    flushList();
    flushQuote();
  };

  for (const raw of lines) {
    const line = raw.trim();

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

  return <div>{blocks}</div>;
}
