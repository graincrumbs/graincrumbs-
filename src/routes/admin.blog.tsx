import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AdminNav } from "@/components/admin/AdminNav";
import { BlogContent } from "@/components/BlogContent";
import {
  DEFAULT_SERIES,
  formatPostDate,
  postsTable,
  slugify,
  type Post,
} from "@/lib/blog";

export const Route = createFileRoute("/admin/blog")({
  head: () => ({
    meta: [{ title: "Blog — Admin — Grain Crumbs" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminBlog,
});

const inputCls =
  "w-full rounded-md border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-[color:var(--gold)] focus:ring-2 focus:ring-[color:var(--gold)]/30";

type Form = {
  title: string;
  slug: string;
  series: string;
  excerpt: string;
  content: string;
  cover_image_url: string;
  cover_image_alt: string;
  meta_description: string;
  status: "draft" | "published";
  published_at: string; // datetime-local value
};

const emptyForm: Form = {
  title: "",
  slug: "",
  series: "",
  excerpt: "",
  content: "",
  cover_image_url: "",
  cover_image_alt: "",
  meta_description: "",
  status: "draft",
  published_at: "",
};

const pad = (n: number) => String(n).padStart(2, "0");
function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function StatusPill({ post }: { post: Post }) {
  const scheduled =
    post.status === "published" && post.published_at && new Date(post.published_at) > new Date();
  const label = scheduled ? "Scheduled" : post.status === "published" ? "Published" : "Draft";
  const live = label === "Published";
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${
        live
          ? "bg-[color:var(--chocolate-dark)] text-[color:var(--cream)]"
          : "border border-[color:var(--chocolate-dark)]/40 text-[color:var(--chocolate-dark)]"
      }`}
    >
      {label}
    </span>
  );
}

function PostEditor({
  post,
  saving,
  error,
  onCancel,
  onSave,
}: {
  post: Post | null;
  saving: boolean;
  error: string | null;
  onCancel: () => void;
  onSave: (form: Form) => void;
}) {
  const [form, setForm] = useState<Form>(
    post
      ? {
          title: post.title,
          slug: post.slug,
          series: post.series ?? "",
          excerpt: post.excerpt ?? "",
          content: post.content,
          cover_image_url: post.cover_image_url ?? "",
          cover_image_alt: post.cover_image_alt ?? "",
          meta_description: post.meta_description ?? "",
          status: post.status,
          published_at: toLocalInput(post.published_at),
        }
      : emptyForm,
  );
  const [slugTouched, setSlugTouched] = useState(!!post);
  const [preview, setPreview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [addingPhoto, setAddingPhoto] = useState(false);
  const [photoNote, setPhotoNote] = useState("");
  const [asGallery, setAsGallery] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const update = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onTitle = (v: string) => {
    setForm((f) => ({ ...f, title: v, slug: slugTouched ? f.slug : slugify(v) }));
  };

  const uploadToBucket = async (file: File): Promise<string> => {
    const ext = file.name.split(".").pop();
    const fileName = `blog-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from("page-images").upload(fileName, file, { upsert: false });
    if (error) throw new Error(error.message);
    return supabase.storage.from("page-images").getPublicUrl(fileName).data.publicUrl;
  };

  const upload = async (file: File) => {
    setUploading(true);
    setLocalError(null);
    try {
      update("cover_image_url", await uploadToBucket(file));
    } catch (e: any) {
      setLocalError("Image upload failed: " + (e?.message ?? "unknown error"));
    } finally {
      setUploading(false);
    }
  };

  // Upload one or more photos and drop them into the article text at the cursor.
  const insertPhotos = async (files: FileList) => {
    setAddingPhoto(true);
    setLocalError(null);
    try {
      const alt = photoNote.replace(/[\[\]\n\r]/g, " ").trim();
      let snippet = "";
      let n = 0;
      for (const file of Array.from(files)) {
        const url = await uploadToBucket(file);
        n += 1;
        if (asGallery) {
          snippet += `![${alt || "Slide " + n}](${url})\n`;
        } else {
          snippet += `\n\n![${alt}](${url})\n\n`;
        }
      }
      if (asGallery) snippet = `\n\n:::gallery\n${snippet}:::\n\n`;
      const pos = textRef.current ? textRef.current.selectionStart : null;
      setForm((f) => {
        const at = pos === null ? f.content.length : Math.min(pos, f.content.length);
        return { ...f, content: f.content.slice(0, at) + snippet + f.content.slice(at) };
      });
      setPhotoNote("");
    } catch (e: any) {
      setLocalError("Photo upload failed: " + (e?.message ?? "unknown error"));
    } finally {
      setAddingPhoto(false);
    }
  };

  const submit = () => {
    setLocalError(null);
    if (!form.title.trim()) return setLocalError("Please add a title.");
    if (!form.slug.trim()) return setLocalError("Please add a URL slug.");
    if (form.status === "published" && !form.content.trim())
      return setLocalError("Add some article text before publishing.");
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
      <div className="my-6 w-full max-w-3xl rounded-[2rem] border border-border bg-background p-6 md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{post ? "Edit" : "New"}</p>
            <h2 className="mt-2 font-display text-3xl">{post ? "Edit article" : "New article"}</h2>
          </div>
          <button onClick={onCancel} aria-label="Close" className="text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          <Field label="Title">
            <input
              value={form.title}
              onChange={(e) => onTitle(e.target.value)}
              placeholder="e.g. Why we use jaggery, not sugar"
              className={inputCls}
            />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Web address (slug)" hint="Made from the title. Don't change it after publishing.">
              <input
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  update("slug", slugify(e.target.value));
                }}
                className={`${inputCls} font-mono text-sm`}
              />
            </Field>
            <Field label="Series (optional)" hint="Use the same name every Saturday.">
              <input
                list="series-options"
                value={form.series}
                onChange={(e) => update("series", e.target.value)}
                placeholder={DEFAULT_SERIES}
                className={inputCls}
              />
              <datalist id="series-options">
                <option value={DEFAULT_SERIES} />
              </datalist>
            </Field>
          </div>

          <Field label="Short summary" hint="Shown on the blog page and in Google. About 1–2 sentences.">
            <textarea
              value={form.excerpt}
              onChange={(e) => update("excerpt", e.target.value)}
              rows={2}
              maxLength={300}
              className={`${inputCls} resize-none`}
            />
          </Field>

          <Field label="Cover photo">
            <div className="flex flex-wrap items-center gap-3">
              {form.cover_image_url && (
                <img src={form.cover_image_url} alt="" className="h-16 w-24 rounded-lg object-cover ring-1 ring-border" />
              )}
              <label className="btn-outline cursor-pointer text-xs">
                {uploading ? "Uploading…" : form.cover_image_url ? "Change photo" : "Upload photo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
                />
              </label>
              {form.cover_image_url && (
                <button type="button" onClick={() => update("cover_image_url", "")} className="text-xs underline text-muted-foreground">
                  Remove
                </button>
              )}
            </div>
            <input
              value={form.cover_image_alt}
              onChange={(e) => update("cover_image_alt", e.target.value)}
              placeholder="Describe the photo in a few words (helps Google & accessibility)"
              className={`${inputCls} mt-3`}
            />
          </Field>

          <Field label="Article">
            <div className="mb-3 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3">
              <input
                value={photoNote}
                onChange={(e) => setPhotoNote(e.target.value)}
                placeholder="Photo caption (optional)"
                className={`${inputCls} min-w-[12rem] flex-1 py-2`}
              />
              <label className="btn-outline cursor-pointer text-xs">
                {addingPhoto ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Uploading…
                  </>
                ) : (
                  <>
                    <ImagePlus className="h-4 w-4" /> Add photos to article
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  disabled={addingPhoto}
                  onChange={(e) => {
                    if (e.target.files?.length) insertPhotos(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
              <label className="flex w-full cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={asGallery}
                  onChange={(e) => setAsGallery(e.target.checked)}
                  className="h-4 w-4"
                />
                Show these photos as a <strong>swipe gallery</strong> (like Instagram slides)
              </label>
              <p className="w-full text-xs text-muted-foreground">
                Click where you want the photos in your text, then add them. You can pick several at once.
                For a gallery at the very top, put it at the start of the article and the cover photo is
                hidden on the article page.
              </p>
            </div>
            <div className="mb-2 flex gap-2">
              <button
                type="button"
                onClick={() => setPreview(false)}
                className={preview ? "btn-outline text-xs" : "btn-primary text-xs"}
              >
                Write
              </button>
              <button
                type="button"
                onClick={() => setPreview(true)}
                className={preview ? "btn-primary text-xs" : "btn-outline text-xs"}
              >
                Preview
              </button>
            </div>
            {preview ? (
              <div className="min-h-[18rem] rounded-md border border-input bg-background px-5 py-3">
                {form.content.trim() ? (
                  <BlogContent content={form.content} />
                ) : (
                  <p className="py-6 text-sm text-muted-foreground">Nothing to preview yet.</p>
                )}
              </div>
            ) : (
              <textarea
                ref={textRef}
                value={form.content}
                onChange={(e) => update("content", e.target.value)}
                rows={18}
                placeholder={"Write your article here.\n\nLeave a blank line between paragraphs."}
                className={`${inputCls} font-mono leading-6`}
              />
            )}
            <details className="mt-2 text-xs text-muted-foreground">
              <summary className="cursor-pointer">Formatting help</summary>
              <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-muted p-3 font-mono">{`## Big heading
### Smaller heading
**bold text**   *italic text*
- bullet point
1. numbered point
> a highlighted quote
[link text](https://example.com)
![photo description](https://image-link)
:::gallery   (swipe gallery: photo lines, then :::)
---  (a divider line)`}</pre>
            </details>
          </Field>

          <Field label="Google description (optional)" hint="If empty, the short summary is used.">
            <textarea
              value={form.meta_description}
              onChange={(e) => update("meta_description", e.target.value)}
              rows={2}
              maxLength={160}
              className={`${inputCls} resize-none`}
            />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Status">
              <select
                value={form.status}
                onChange={(e) => update("status", e.target.value as Form["status"])}
                className={inputCls}
              >
                <option value="draft">Draft (only you can see it)</option>
                <option value="published">Published</option>
              </select>
            </Field>
            <Field label="Publish date" hint="Leave empty for 'now'. A future date schedules it.">
              <input
                type="datetime-local"
                value={form.published_at}
                onChange={(e) => update("published_at", e.target.value)}
                className={inputCls}
              />
            </Field>
          </div>
        </div>

        {(localError || error) && (
          <p className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {localError || error}
          </p>
        )}

        <div className="mt-7 flex justify-end gap-3">
          <button onClick={onCancel} className="btn-outline">
            Cancel
          </button>
          <button onClick={submit} disabled={saving || uploading || addingPhoto} className="btn-primary disabled:opacity-60">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Saving…
              </>
            ) : form.status === "published" ? (
              "Save & publish"
            ) : (
              "Save draft"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function AdminBlog() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<Post[]>([]);
  const [editing, setEditing] = useState<Post | null>(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<Post | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const load = async () => {
    const { data, error } = await postsTable().select("*").order("created_at", { ascending: false });
    if (error) {
      setError(
        error.message.includes("posts")
          ? "The blog table is not set up yet. Run the blog SQL in Supabase first."
          : error.message,
      );
      return;
    }
    setPosts((data ?? []) as Post[]);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        navigate({ to: "/admin/login" });
        return;
      }
      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", sess.session.user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (!roleRow) {
        await supabase.auth.signOut();
        navigate({ to: "/admin/login" });
        return;
      }
      await load();
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  const save = async (form: Form) => {
    setSaving(true);
    setSaveError(null);
    try {
      let publishedAt: string | null = null;
      if (form.status === "published") {
        publishedAt = form.published_at
          ? new Date(form.published_at).toISOString()
          : editing?.published_at ?? new Date().toISOString();
      } else if (form.published_at) {
        publishedAt = new Date(form.published_at).toISOString();
      }

      const row = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        series: form.series.trim() || null,
        excerpt: form.excerpt.trim() || null,
        content: form.content,
        cover_image_url: form.cover_image_url || null,
        cover_image_alt: form.cover_image_alt.trim() || null,
        meta_description: form.meta_description.trim() || null,
        status: form.status,
        published_at: publishedAt,
      };

      const { error } = editing
        ? await postsTable().update(row).eq("id", editing.id)
        : await postsTable().insert(row);
      if (error) {
        setSaveError(
          error.code === "23505"
            ? "An article with this web address (slug) already exists. Please change the slug."
            : error.message,
        );
        return;
      }
      setEditing(null);
      setAdding(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    const { error } = await postsTable().delete().eq("id", deleting.id);
    if (error) setError(error.message);
    else setPosts((ps) => ps.filter((p) => p.id !== deleting.id));
    setDeleting(null);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/admin/login" });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <section className="section">
      <div className="container-prose">
        <p className="divider-gold eyebrow">Admin</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl md:text-5xl">Blog</h1>
            <p className="mt-2 text-sm text-muted-foreground">{posts.length} articles</p>
          </div>
          <button
            onClick={() => {
              setSaveError(null);
              setAdding(true);
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" /> New article
          </button>
        </div>

        <div className="mt-6">
          <AdminNav active="blog" onSignOut={signOut} />
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
        )}

        <div className="mt-8 space-y-3">
          {posts.length === 0 && !error && (
            <div className="rounded-[1.5rem] border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              No articles yet. Click <strong>New article</strong> to write your first one.
            </div>
          )}
          {posts.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-[1.25rem] border border-border bg-card p-4 md:p-5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                {p.cover_image_url ? (
                  <img src={p.cover_image_url} alt="" className="h-14 w-20 shrink-0 rounded-lg object-cover" />
                ) : (
                  <div className="h-14 w-20 shrink-0 rounded-lg bg-muted" />
                )}
                <div className="min-w-0">
                  <p className="truncate font-display text-xl">{p.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {p.series ? `${p.series} · ` : ""}
                    {p.published_at ? formatPostDate(p.published_at) : "Not dated"} · /blog/{p.slug}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill post={p} />
                {p.status === "published" && (
                  <Link to="/blog/$slug" params={{ slug: p.slug }} target="_blank" className="btn-outline text-xs">
                    View
                  </Link>
                )}
                <button
                  onClick={() => {
                    setSaveError(null);
                    setEditing(p);
                  }}
                  className="btn-outline text-xs"
                  aria-label="Edit"
                >
                  <Pencil className="h-4 w-4" /> Edit
                </button>
                <button
                  onClick={() => setDeleting(p)}
                  className="btn-outline text-xs"
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {(adding || editing) && (
        <PostEditor
          key={editing?.id ?? "new"}
          post={editing}
          saving={saving}
          error={saveError}
          onCancel={() => {
            setAdding(false);
            setEditing(null);
          }}
          onSave={save}
        />
      )}

      {deleting && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-[1.5rem] bg-background p-6 text-center">
            <h3 className="font-display text-2xl">Delete this article?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              “{deleting.title}” will be removed permanently.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button onClick={() => setDeleting(null)} className="btn-outline">
                Cancel
              </button>
              <button onClick={confirmDelete} className="btn-primary">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
