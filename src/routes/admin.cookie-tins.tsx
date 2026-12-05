import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AdminNav } from "@/components/admin/AdminNav";
import { slugify } from "@/lib/blog";
import { tinsTable, type TinRow } from "@/lib/use-cookie-tins";

export const Route = createFileRoute("/admin/cookie-tins")({
  head: () => ({
    meta: [{ title: "Cookie Tins — Admin — Grain Crumbs" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminCookieTins,
});

const inputCls =
  "w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none transition focus:border-[color:var(--gold)] focus:ring-2 focus:ring-[color:var(--gold)]/30";

type Draft = {
  name: string;
  blurb: string;
  price_duo: string;
  price_share: string;
  price_gather: string;
  sort_order: string;
  active: boolean;
};

const toDraft = (r: TinRow): Draft => ({
  name: r.name,
  blurb: r.blurb ?? "",
  price_duo: String(r.price_duo),
  price_share: String(r.price_share),
  price_gather: String(r.price_gather),
  sort_order: String(r.sort_order),
  active: r.active,
});

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
      {children}
    </span>
  );
}

function FlavourCard({
  row,
  onSaved,
  onDelete,
}: {
  row: TinRow;
  onSaved: () => void;
  onDelete: (row: TinRow) => void;
}) {
  const [d, setD] = useState<Draft>(toDraft(row));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    setMsg(null);
    setD((x) => ({ ...x, [k]: v }));
  };

  const save = async () => {
    setMsg(null);
    const prices = [d.price_duo, d.price_share, d.price_gather].map((p) => Number(p));
    if (!d.name.trim()) return setMsg({ ok: false, text: "Please add a flavour name." });
    if (prices.some((p) => !Number.isInteger(p) || p < 0))
      return setMsg({ ok: false, text: "Prices must be whole numbers, like 270." });
    if (d.active && prices.some((p) => p === 0))
      return setMsg({ ok: false, text: "Add all 3 prices before switching this flavour on." });
    setSaving(true);
    const { error } = await tinsTable()
      .update({
        name: d.name.trim(),
        blurb: d.blurb.trim(),
        price_duo: prices[0],
        price_share: prices[1],
        price_gather: prices[2],
        sort_order: Number(d.sort_order) || 0,
        active: d.active,
      })
      .eq("id", row.id);
    setSaving(false);
    if (error) return setMsg({ ok: false, text: error.message });
    setMsg({ ok: true, text: "Saved. It's live on the website now." });
    onSaved();
  };

  return (
    <div className="rounded-[1.5rem] border border-border bg-card p-5 md:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-2xl">{row.name}</h2>
        <button
          onClick={() => onDelete(row)}
          aria-label={`Delete ${row.name}`}
          className="text-muted-foreground hover:text-red-700"
        >
          <Trash2 className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <label>
          <Label>Flavour name</Label>
          <input value={d.name} onChange={(e) => set("name", e.target.value)} className={inputCls} />
        </label>
        <label>
          <Label>Short line shown on the card</Label>
          <input value={d.blurb} onChange={(e) => set("blurb", e.target.value)} className={inputCls} />
        </label>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <label>
          <Label>Duo price ₹</Label>
          <input
            inputMode="numeric"
            value={d.price_duo}
            onChange={(e) => set("price_duo", e.target.value.replace(/\D/g, ""))}
            className={inputCls}
          />
        </label>
        <label>
          <Label>Share price ₹</Label>
          <input
            inputMode="numeric"
            value={d.price_share}
            onChange={(e) => set("price_share", e.target.value.replace(/\D/g, ""))}
            className={inputCls}
          />
        </label>
        <label>
          <Label>Gather price ₹</Label>
          <input
            inputMode="numeric"
            value={d.price_gather}
            onChange={(e) => set("price_gather", e.target.value.replace(/\D/g, ""))}
            className={inputCls}
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-5">
        <label className="w-24">
          <Label>Order</Label>
          <input
            inputMode="numeric"
            value={d.sort_order}
            onChange={(e) => set("sort_order", e.target.value.replace(/\D/g, ""))}
            className={inputCls}
          />
        </label>
        <label className="flex cursor-pointer items-center gap-2 pb-2.5 text-sm">
          <input
            type="checkbox"
            checked={d.active}
            onChange={(e) => set("active", e.target.checked)}
            className="h-4 w-4"
          />
          Show on website
        </label>
        <button onClick={save} disabled={saving} className="btn-primary ml-auto disabled:opacity-60">
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Saving…
            </>
          ) : (
            "Save"
          )}
        </button>
      </div>

      {msg && (
        <p
          className={`mt-3 rounded-lg px-4 py-2.5 text-sm ${
            msg.ok
              ? "border border-green-200 bg-green-50 text-green-800"
              : "border border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {msg.text}
        </p>
      )}
    </div>
  );
}

function AdminCookieTins() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<TinRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<TinRow | null>(null);
  const [adding, setAdding] = useState(false);

  const load = async () => {
    const { data, error } = await tinsTable().select("*").order("sort_order", { ascending: true });
    if (error) {
      setError(
        error.message.includes("cookie_tin_flavours")
          ? "The cookie tin table is not set up yet. Run the cookie tin SQL in Supabase first."
          : error.message,
      );
      return;
    }
    setError(null);
    setRows((data ?? []) as TinRow[]);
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

  const addFlavour = async () => {
    setAdding(true);
    const next = rows.reduce((m, r) => Math.max(m, r.sort_order), 0) + 1;
    const name = "New flavour";
    const { error } = await tinsTable().insert({
      name,
      slug: `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`,
      blurb: "",
      price_duo: 0,
      price_share: 0,
      price_gather: 0,
      sort_order: next,
      active: false, // hidden until she fills in the prices and switches it on
    });
    setAdding(false);
    if (error) setError(error.message);
    else await load();
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    const { error } = await tinsTable().delete().eq("id", deleting.id);
    if (error) setError(error.message);
    else setRows((rs) => rs.filter((r) => r.id !== deleting.id));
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
            <h1 className="font-display text-4xl md:text-5xl">Cookie Tins</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Change flavours and prices. Duo is the starting price shown as “from”.
            </p>
          </div>
          <button onClick={addFlavour} disabled={adding} className="btn-primary disabled:opacity-60">
            <Plus className="h-4 w-4" /> Add flavour
          </button>
        </div>

        <div className="mt-6">
          <AdminNav active="cookie_tins" onSignOut={signOut} />
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
        )}

        <div className="mt-8 space-y-5">
          {rows.length === 0 && !error && (
            <div className="rounded-[1.5rem] border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              No flavours yet. Click <strong>Add flavour</strong>.
            </div>
          )}
          {rows.map((r) => (
            <FlavourCard key={r.id} row={r} onSaved={load} onDelete={setDeleting} />
          ))}
        </div>
      </div>

      {deleting && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-[1.5rem] bg-background p-6 text-center">
            <h3 className="font-display text-2xl">Delete this flavour?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              “{deleting.name}” will be removed from the website. To hide it without deleting, untick
              “Show on website” instead.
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
