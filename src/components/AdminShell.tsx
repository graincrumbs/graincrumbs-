import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BarChart3, Cake, Cookie, FileText, Gift, Images, KeyRound, LayoutDashboard, LogOut, Menu, Package, PenLine, ShoppingBag } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PushNotificationToggle } from "@/components/admin/PushNotificationToggle";

const ADMIN_LINKS = [
  ["/admin/products", "Brownies", Package],
  ["/admin/brownie-tubs", "Brownie Tubs", Package],
  ["/admin/cake-flavours", "Cakes", Cake],
  ["/admin/cookie-tins", "Cookie Tins", Cookie],
  ["/admin/menu", "Mini Cookies & Boxes", Gift],
  ["/admin/lite", "Lite", Package],
  ["/admin/pro", "Pro", Package],
  ["/admin/gallery", "Gallery", Images],
  ["/admin/pages", "Pages", FileText],
  ["/admin/blog", "Blog", PenLine],
  ["/admin/analytics", "Analytics", BarChart3],
  ["/admin/change-password", "Change Password", KeyRound],
] as const;

const MENU_PATHS: string[] = [
  "/admin/products", "/admin/brownie-tubs", "/admin/cake-flavours", "/admin/cookie-tins", "/admin/menu", "/admin/lite", "/admin/pro",
];

/** Sidebar on desktop, bottom tab bar on phones, shared by every signed-in admin page. */
export function AdminShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { pathname, hash: urlHash } = useRouterState({ select: (s) => s.location });
  // The server never sees the #hash, so apply it only after the first render.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const hash = ready ? urlHash : "";
  const [sheet, setSheet] = useState<"menu" | "more" | null>(null);
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    setSheet(null);
    main.current?.scrollTo(0, 0);
  }, [pathname, hash]);

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/admin/login" });
  };

  const onDashboard = pathname === "/admin";
  const overview = onDashboard && hash !== "orders";
  const orders = onDashboard && hash === "orders";
  const navClass = (on: boolean) =>
    `flex shrink-0 items-center gap-3 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm ${
      on ? "bg-[color:var(--chocolate-dark)] text-[color:var(--cream)]" : "hover:bg-[color:var(--cream-dark)]"
    }`;
  const tabClass = (on: boolean) =>
    `flex min-w-0 flex-col items-center gap-1 border-t-2 py-2 text-[10px] ${
      on ? "border-[color:var(--chocolate-dark)] font-semibold" : "border-transparent text-muted-foreground"
    }`;

  return (
    <div className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-background lg:flex-row">
      <aside className="flex shrink-0 flex-col bg-background lg:w-64 lg:border-r lg:border-border">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2 lg:px-5 lg:py-5">
          <Link to="/" className="flex items-center gap-3">
            <img src="/assets/grain-crumbs/logo-premium.png" alt="" className="h-11 w-11 rounded-full object-contain" />
            <span>
              <span className="block font-display text-lg leading-tight">Grain Crumbs</span>
              <span className="block text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Admin</span>
            </span>
          </Link>
          <button onClick={signOut} aria-label="Sign out" className="grid h-10 w-10 place-items-center rounded-full border border-border lg:hidden">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
        <nav aria-label="Admin sections" className="hidden flex-1 flex-col gap-1 overflow-y-auto p-4 lg:flex">
          <Link to="/admin" className={navClass(overview)}>
            <LayoutDashboard className="h-4 w-4" /> Overview
          </Link>
          <Link to="/admin" hash="orders" className={navClass(orders)}>
            <ShoppingBag className="h-4 w-4" /> Orders
          </Link>
          {ADMIN_LINKS.map(([to, label, Icon]) => (
            <Link key={to} to={to} className={navClass(pathname === to)}>
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
        </nav>
        <div className="hidden border-t border-border p-4 lg:block">
          <button onClick={signOut} className="flex items-center gap-2 text-xs uppercase tracking-[0.18em]">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <main ref={main} className="min-h-0 min-w-0 flex-1 overflow-y-auto">{children}</main>

      {sheet && (
        <div className="absolute inset-0 z-40 flex items-end bg-black/40 pb-16 lg:hidden" onClick={() => setSheet(null)}>
          <div className="max-h-[70vh] w-full overflow-y-auto rounded-t-3xl bg-background p-4" onClick={(e) => e.stopPropagation()}>
            <p className="eyebrow">{sheet === "menu" ? "Menu & pricing" : "More"}</p>
            {sheet === "more" && <div className="mt-3"><PushNotificationToggle /></div>}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {ADMIN_LINKS.filter(([to]) =>
                sheet === "menu"
                  ? MENU_PATHS.includes(to)
                  : !MENU_PATHS.includes(to) && to !== "/admin/gallery" && to !== "/admin/analytics",
              ).map(([to, label, Icon]) => (
                <Link key={to} to={to} onClick={() => setSheet(null)} className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-3 text-center text-xs font-medium leading-tight">
                  <Icon className="h-5 w-5" /> {label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
      <nav aria-label="Admin tabs" className="relative z-30 grid shrink-0 grid-cols-6 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] lg:hidden">
        <Link to="/admin" onClick={() => setSheet(null)} className={tabClass(!sheet && overview)}>
          <LayoutDashboard className="h-5 w-5" /> Overview
        </Link>
        <Link to="/admin" hash="orders" onClick={() => setSheet(null)} className={tabClass(!sheet && orders)}>
          <ShoppingBag className="h-5 w-5" /> Orders
        </Link>
        <button type="button" onClick={() => setSheet(sheet === "menu" ? null : "menu")} className={tabClass(sheet === "menu" || (!sheet && MENU_PATHS.includes(pathname)))}>
          <Package className="h-5 w-5" /> Products
        </button>
        <Link to="/admin/gallery" className={tabClass(!sheet && pathname === "/admin/gallery")}>
          <Images className="h-5 w-5" /> Gallery
        </Link>
        <Link to="/admin/analytics" className={tabClass(!sheet && pathname === "/admin/analytics")}>
          <BarChart3 className="h-5 w-5" /> Analytics
        </Link>
        <button type="button" onClick={() => setSheet(sheet === "more" ? null : "more")} className={tabClass(sheet === "more")}>
          <Menu className="h-5 w-5" /> More
        </button>
      </nav>
    </div>
  );
}
