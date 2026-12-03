import { createFileRoute, Link } from "@tanstack/react-router";
import {
  SITE_URL,
  fetchPublishedPosts,
  formatPostDate,
  plainSummary,
  readingMinutes,
} from "@/lib/blog";

const TITLE = "Blog — Millet Brownie Stories & Healthy Treat Tips | Grain Crumbs";
const DESCRIPTION =
  "Read the Grain Crumbs blog: the stories, ingredients and thinking behind our millet brownies. Includes our Saturday series, Beyond The Bite.";

export const Route = createFileRoute("/blog/")({
  loader: async () => ({ posts: await fetchPublishedPosts() }),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: `${SITE_URL}/blog` },
      { property: "og:site_name", content: "Grain Crumbs" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/blog` }],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const { posts } = Route.useLoaderData();
  const [featured, ...rest] = posts;

  return (
    <>
      <section className="border-b border-border/60">
        <div className="container-prose py-16 text-center md:py-24">
          <p className="divider-gold eyebrow">The Journal</p>
          <h1 className="mx-auto mt-5 max-w-3xl font-display text-5xl leading-tight md:text-6xl">
            Stories from the <span className="italic text-[color:var(--chocolate)]">kitchen</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
            Ingredients, ideas and the thinking behind every batch. New in the Saturday series,{" "}
            <strong>Beyond The Bite</strong>.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container-prose">
          {posts.length === 0 ? (
            <div className="mx-auto max-w-md rounded-[2rem] border border-border bg-card p-10 text-center">
              <h2 className="font-display text-2xl">Our first stories are coming soon</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Check back on Saturday, or explore the brownies in the meantime.
              </p>
              <Link to="/brownies" className="btn-primary mt-6">
                See the brownies
              </Link>
            </div>
          ) : (
            <>
              {featured && (
                <Link
                  to="/blog/$slug"
                  params={{ slug: featured.slug }}
                  className="group grid overflow-hidden rounded-[2rem] border border-border bg-card md:grid-cols-2"
                >
                  <div className="aspect-[4/3] bg-muted md:aspect-auto">
                    {featured.cover_image_url && (
                      <img
                        src={featured.cover_image_url}
                        alt={featured.cover_image_alt || featured.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                  <div className="flex flex-col justify-center p-7 md:p-10">
                    <PostMeta
                      series={featured.series}
                      date={featured.published_at}
                      minutes={readingMinutes(featured.content)}
                    />
                    <h2 className="mt-4 font-display text-3xl leading-tight md:text-4xl">
                      {featured.title}
                    </h2>
                    <p className="mt-4 text-muted-foreground">
                      {featured.excerpt || plainSummary(featured.content)}
                    </p>
                    <span className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--chocolate)]">
                      Read the story →
                    </span>
                  </div>
                </Link>
              )}

              {rest.length > 0 && (
                <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((p) => (
                    <Link
                      key={p.id}
                      to="/blog/$slug"
                      params={{ slug: p.slug }}
                      className="group overflow-hidden rounded-[1.5rem] border border-border bg-card"
                    >
                      <div className="aspect-[4/3] bg-muted">
                        {p.cover_image_url && (
                          <img
                            src={p.cover_image_url}
                            alt={p.cover_image_alt || p.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                          />
                        )}
                      </div>
                      <div className="p-6">
                        <PostMeta
                          series={p.series}
                          date={p.published_at}
                          minutes={readingMinutes(p.content)}
                        />
                        <h3 className="mt-3 font-display text-2xl leading-snug">{p.title}</h3>
                        <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">
                          {p.excerpt || plainSummary(p.content)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}

function PostMeta({
  series,
  date,
  minutes,
}: {
  series: string | null;
  date: string | null;
  minutes: number;
}) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
      {series && (
        <span className="rounded-full border border-[color:var(--gold)]/50 px-2.5 py-0.5 font-semibold text-[color:var(--chocolate)]">
          {series}
        </span>
      )}
      <span>{formatPostDate(date)}</span>
      <span>· {minutes} min read</span>
    </p>
  );
}
