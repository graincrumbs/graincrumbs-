import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Loader2, Trash2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AdminNav } from "@/components/admin/AdminNav";
import { GALLERY_CATEGORIES } from "@/lib/gallery";

export const Route = createFileRoute("/admin/gallery")({
  head: () => ({ meta: [{ title: "Gallery — Admin — Grain Crumbs" }, { name: "robots", content: "noindex" }] }),
  component: AdminGallery,
});

type Row = {
  id: string;
  image_url: string;
  category: string;
  caption: string | null;
  is_active: boolean;
};

const ADMIN_EMAIL = "ankita.junankar@gmail.com";
const BUCKET = "product-images"; // same storage bucket the product photos already use

// The gallery table is new, so the generated Supabase types don't know it yet.
const db = supabase as unknown as { from: (table: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any

const inputCls =
  "rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-[color:var(--gold)] focus:ring-2 focus:ring-[color:var(--gold)]/30";

function AdminGallery() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
  const [uploadCategory, setUploadCategory] = useState<string>(GALLERY_CATEGORIES[0].key);
  const [uploadCaption, setUploadCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState<string>("all");
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await db
      .from("gallery_items")
      .select("id,image_url,category,caption,is_active")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) setMessage("Could not load photos: " + error.message);
    else setRows((data ?? []) as Row[]);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        navigate({ to: "/admin/login" });
        return;
      }
      const isKnownAdmin = sess.session.user.email?.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", sess.session.user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (!roleRow && !isKnownAdmin) {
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
  }, [navigate, load]);

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/admin/login" });
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setMessage(null);
    let failed = 0;
    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `gallery/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: false });
      if (upErr) {
        failed++;
        continue;
      }
      const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
      const { error: insErr } = await db.from("gallery_items").insert({
        image_url: pub.publicUrl,
        category: uploadCategory,
        caption: uploadCaption.trim() || null,
        sort_order: 0,
      });
      if (insErr) failed++;
    }
    if (fileRef.current) fileRef.current.value = "";
    setUploadCaption("");
    await load();
    setUploading(false);
    setMessage(failed ? `${failed} photo(s) failed to upload.` : "Photos added.");
  };

  const update = async (id: string, patch: Partial<Row>) => {
    const { error } = await db.from("gallery_items").update(patch).eq("id", id);
    if (error) setMessage("Update failed: " + error.message);
    else setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const remove = async (row: Row) => {
    if (!window.confirm("Remove this photo from the gallery?")) return;
    const { error } = await db.from("gallery_items").delete().eq("id", row.id);
    if (error) {
      setMessage("Delete failed: " + error.message);
      return;
    }
    // Also clean up the stored file when it lives in our bucket.
    const marker = `/${BUCKET}/`;
    const idx = row.image_url.indexOf(marker);
    if (idx !== -1) await supabase.storage.from(BUCKET).remove([row.image_url.slice(idx + marker.length)]);
    setRows((rs) => rs.filter((r) => r.id !== row.id));
  };

  const shown = filter === "all" ? rows : rows.filter((r) => r.category === filter);

  if (loading) {
    return (
      <section className="section">
        <div className="container-prose flex justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container-prose">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="divider-gold eyebrow">Admin</p>
            <h1 className="mt-3 font-display text-4xl md:text-5xl">Gallery</h1>
            <p className="mt-2 text-sm text-muted-foreground">{rows.length} photos · shown on the homepage and Our Creations page</p>
          </div>
          <AdminNav active="gallery" onSignOut={signOut} />
        </div>

        <div className="mt-8 rounded-2xl border border-border bg-card p-5">
          <p className="font-medium">Add photos</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <select value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value)} className={inputCls}>
              {GALLERY_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
            <input
              value={uploadCaption}
              onChange={(e) => setUploadCaption(e.target.value)}
              placeholder="Caption (optional)"
              className={`${inputCls} min-w-[200px] flex-1`}
            />
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()} className="btn-primary">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploading ? "Uploading…" : "Choose photos"}
            </button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            You can pick many photos at once; they all go into the category selected here. You can change a photo's category below.
          </p>
          {message && <p className="mt-3 text-sm text-[color:var(--chocolate)]">{message}</p>}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {[{ key: "all", label: "All" }, ...GALLERY_CATEGORIES].map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setFilter(c.key)}
              className={filter === c.key ? "btn-primary" : "btn-outline"}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((r) => (
            <div key={r.id} className={`overflow-hidden rounded-xl border border-border bg-card ${r.is_active ? "" : "opacity-60"}`}>
              <img src={r.image_url} alt={r.caption || "Gallery photo"} loading="lazy" className="aspect-square w-full object-cover" />
              <div className="space-y-2 p-3">
                <select
                  value={r.category}
                  onChange={(e) => update(r.id, { category: e.target.value })}
                  className={`${inputCls} w-full`}
                >
                  {GALLERY_CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => update(r.id, { is_active: !r.is_active })}
                    className="btn-outline flex-1 !px-3 !py-2 text-xs"
                  >
                    {r.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    {r.is_active ? "Visible" : "Hidden"}
                  </button>
                  <button type="button" onClick={() => remove(r)} aria-label="Delete photo" className="btn-outline !px-3 !py-2">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {shown.length === 0 && (
          <p className="mt-10 text-center text-sm text-muted-foreground">
            No photos here yet. Add some above. Until you add photos, the gallery section stays hidden on the website.
          </p>
        )}
      </div>
    </section>
  );
}
