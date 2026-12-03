import { supabase } from "@/integrations/supabase/client";

export const SITE_URL = "https://graincrumbs.com";
export const DEFAULT_SERIES = "Beyond The Bite";

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  series: string | null;
  meta_description: string | null;
  status: "draft" | "published";
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

// The `posts` table is new, so it is not in the auto-generated Supabase types yet.
// This small helper keeps everything else fully typed.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const postsTable = () => (supabase as any).from("posts");

const LIST_COLUMNS =
  "id, slug, title, excerpt, cover_image_url, cover_image_alt, series, published_at, content";

/** Published posts for the public blog page (newest first). Never throws. */
export async function fetchPublishedPosts(): Promise<Post[]> {
  try {
    const { data, error } = await postsTable()
      .select(LIST_COLUMNS)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false });
    if (error) return [];
    return (data ?? []) as Post[];
  } catch {
    return [];
  }
}

/** One published post by slug, or null. Never throws. */
export async function fetchPostBySlug(slug: string): Promise<Post | null> {
  try {
    const { data, error } = await postsTable()
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .maybeSingle();
    if (error) return null;
    return (data ?? null) as Post | null;
  } catch {
    return null;
  }
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export function formatPostDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

export function readingMinutes(content: string) {
  const words = content
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/^:::.*$/gm, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Plain-text summary used when no excerpt was written. */
export function plainSummary(content: string, max = 160) {
  const text = content
    .replace(/:::\s*gallery[\s\S]*?(:::|$)/gi, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? text.slice(0, max - 1).trimEnd() + "…" : text;
}
