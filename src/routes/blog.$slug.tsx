import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { BlogContent } from "@/components/BlogContent";
import {
  SITE_URL,
  fetchPostBySlug,
  fetchPublishedPosts,
  formatPostDate,
  plainSummary,
  readingMinutes,
} from "@/lib/blog";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await fetchPostBySlug(params.slug);
    if (!post) throw notFound();
    const all = await fetchPublishedPosts();
    const more = all.filter((p) => p.slug !== post.slug).slice(0, 3);
    return { post, more };
  },
  head: ({ loaderData }) => {
    const post = loaderData?.post;
    if (!post) return { meta: [{ title: "Post not found — Grain Crumbs" }] };

    const url = `${SITE_URL}/blog/${post.slug}`;
    const description =
      post.meta_description || post.excerpt || plainSummary(post.content);
    const image = post.cover_image_url || undefined;

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description,
      image: image ? [image] : undefined,
      datePublished: post.published_at ?? undefined,
      dateModified: post.updated_at,
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: "Grain Crumbs" },
      publisher: { "@type": "Organization", name: "Grain Crumbs" },
    };

    return {
      meta: [
        { title: `${post.title} — Grain Crumbs` },
        { name: "description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:title", content: post.title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:site_name", content: "Grain Crumbs" },
        ...(image
          ? [
              { property: "og:image", content: image },
              { name: "twitter:card", content: "summary_large_image" },
            ]
          : []),
        ...(post.published_at
          ? [{ property: "article:published_time", content: post.published_at }]
          : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          // "<" is escaped so post text can never close the script tag.
          children: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        },
      ],
    };
  },
  notFoundComponent: () => (
    <section className="section">
      <div className="container-prose max-w-lg text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-4 font-display text-4xl">That story isn't here</h1>
        <p className="mt-3 text-muted-foreground">
          It may have moved, or it hasn't been published yet.
        </p>
        <Link to="/blog" className="btn-primary mt-8">
          Back to the blog
        </Link>
      </div>
    </section>
  ),
  component: BlogPostPage,
});

function BlogPostPage() {
  const { post, more } = Route.useLoaderData();
  // If the article opens with a swipe gallery, that gallery IS the top image.
  const startsWithGallery = (post.content.match(/^\s*!\[[^\]]*\]\([^)\s]+\)\s*$/gm) ?? []).length > 1;

  return (
    <article>
      <header className="border-b border-border/60">
        <div className="container-prose max-w-3xl py-14 text-center md:py-20">
          <Link
            to="/blog"
            className="text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground"
          >
            ← All stories
          </Link>
          {post.series && (
            <p className="mt-6">
              <span className="rounded-full border border-[color:var(--gold)]/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--chocolate)]">
                {post.series}
              </span>
            </p>
          )}
          <h1 className="mt-5 font-display text-4xl leading-tight md:text-6xl">{post.title}</h1>
          <p className="mt-5 text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {formatPostDate(post.published_at)} · {readingMinutes(post.content)} min read
          </p>
        </div>
      </header>

      {post.cover_image_url && !startsWithGallery && (
        <div className="container-prose max-w-4xl pt-10">
          <img
            src={post.cover_image_url}
            alt={post.cover_image_alt || post.title}
            className="h-auto w-full rounded-2xl md:rounded-[2rem]"
          />
        </div>
      )}

      <div className="container-prose max-w-2xl py-10 md:py-14">
        <BlogContent content={post.content} />

        <div className="mt-14 rounded-[2rem] border border-border bg-card p-8 text-center">
          <p className="eyebrow">Made for you</p>
          <h2 className="mt-3 font-display text-3xl">Taste what we write about</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Millet brownies, sweetened with jaggery and baked in small batches.
          </p>
          <Link to="/" hash="our-menus" className="btn-primary mt-6">
            Explore Menu
          </Link>
        </div>
      </div>

      {more.length > 0 && (
        <section className="border-t border-border/60">
          <div className="container-prose py-14">
            <h2 className="text-center font-display text-3xl">Keep reading</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {more.map((p) => (
                <Link
                  key={p.id}
                  to="/blog/$slug"
                  params={{ slug: p.slug }}
                  className="rounded-[1.5rem] border border-border bg-card p-6 transition hover:border-[color:var(--gold)]"
                >
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                    {formatPostDate(p.published_at)}
                  </p>
                  <h3 className="mt-2 font-display text-xl leading-snug">{p.title}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
