import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { menuTable, type MenuItem } from "@/lib/use-menu-items";

export const Route = createFileRoute("/admin/menu")({
  head: () => ({ meta: [{ title: "Menu — Admin — Grain Crumbs" }, { name: "robots", content: "noindex" }] }),
  component: AdminMenuPage,
});

function AdminMenuPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [message, setMessage] = useState("Loading…");

  useEffect(() => {
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return void navigate({ to: "/admin/login" });
      const { data, error } = await menuTable().select("*").order("sort_order");
      setItems(data ?? []);
      setMessage(error ? "Could not load. Has the menu_items SQL been run in Supabase?" : "");
    })();
  }, [navigate]);

  const change = (key: string, patch: Partial<MenuItem>) =>
    setItems((list) => list.map((i) => (i.key === key ? { ...i, ...patch } : i)));

  const upload = async (key: string, file: File) => {
    const path = `menu/${key}-${Date.now()}.${file.name.split(".").pop()}`;
    const { error } = await supabase.storage.from("product-images").upload(path, file);
    if (error) return void toast.error(error.message);
    const { data } = supabase.storage.from("product-images").getPublicUrl(path);
    change(key, { image_url: data.publicUrl });
    toast.success("Photo uploaded. Press Save.");
  };

  const save = async (item: MenuItem) => {
    if (!item.price || (item.price2_label && !item.price2)) return void toast.error("Enter every price.");
    const { data, error } = await menuTable()
      .update({ price: item.price, price2: item.price2, image_url: item.image_url })
      .eq("key", item.key)
      .select();
    if (error || !data?.length) return void toast.error(error?.message ?? "Not saved. Please sign in as admin.");
    toast.success(`${item.label} saved`);
  };

  return (
    <section className="section">
      <div className="container-prose max-w-3xl">
        <Link to="/admin" className="underline-link text-sm">← Back to admin</Link>
        <h1 className="mt-3 font-display text-4xl">Menu photos &amp; pricing</h1>
        {message && <p className="mt-4 text-muted-foreground">{message}</p>}
        {items.map((item) => (
          <div key={item.key} className="mt-4 rounded-2xl border border-border bg-card p-4">
            <h2 className="font-display text-xl">{item.label}</h2>
            <div className="mt-3 flex flex-wrap items-end gap-4">
              {(["price", "price2"] as const).map((field) => {
                const label = field === "price" ? item.price_label : item.price2_label;
                return label ? (
                  <label key={field} className="text-sm">
                    {label} (₹)
                    <input
                      type="number"
                      min={1}
                      value={item[field] ?? ""}
                      onChange={(e) => change(item.key, { [field]: Math.round(Number(e.target.value)) })}
                      className="mt-1 block w-32 rounded-lg border border-border bg-background px-3 py-2"
                    />
                  </label>
                ) : null;
              })}
              {item.key !== "tasting-box" && (
                <label className="text-sm">
                  New photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && upload(item.key, e.target.files[0])}
                    className="mt-1 block text-xs"
                  />
                </label>
              )}
              {item.image_url && <img src={item.image_url} alt="" className="h-16 w-16 rounded-lg object-cover" />}
              <button type="button" onClick={() => save(item)} className="btn-primary">Save</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
