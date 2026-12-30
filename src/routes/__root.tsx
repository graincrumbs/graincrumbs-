import { AdminShell } from "@/components/admin/AdminShell";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { CartProvider } from "../lib/cart-context";
import { Toaster } from "../components/ui/sonner";
import { AiConciergeWidget } from "../components/ai/AiConciergeWidget";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-4 text-5xl">Page not found</h1>
        <p className="mt-3 text-muted-foreground">
          The page you're looking for has wandered off. Let's get you back to the brownies.
        </p>
        <div className="mt-8">
          <Link to="/" className="btn-primary">Go home</Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-2xl">This page didn't load</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Something went wrong. Try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="btn-primary"
          >
            Try again
          </button>
          <a href="/" className="btn-outline">Go home</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Grain Crumbs — Millet Brownies. Crafted Differently." },
      {
        name: "description",
        content:
          "Premium millet brownies from Pune. Made with ragi, foxtail millet, oats & buckwheat. Sweetened with jaggery. No maida, no refined sugar.",
      },
      { name: "author", content: "Grain Crumbs" },
      { name: "theme-color", content: "#F8F3EB" },
      { property: "og:title", content: "Grain Crumbs — Millet Brownies" },
      { property: "og:description", content: "Brownies made differently — with millet flour, jaggery & premium couverture chocolate." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/assets/grain-crumbs/logo-premium.png" },
      { rel: "apple-touch-icon", href: "/assets/grain-crumbs/logo-premium.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

// Routes listed here render WITHOUT the full site header/footer (no nav links
// to other products/categories). Use this for single-product landing pages
// meant to be shared as a standalone link (e.g. Instagram product link),
// where the page must only ever show that one product.
const MINIMAL_CHROME_ROUTES = ["/signature-assorted-box"];

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isMinimalChrome = MINIMAL_CHROME_ROUTES.includes(pathname);
  // The router ignores a click on a link to the address you are already on, so
  // scroll to the menu cards ourselves when "Order Now" is pressed again.
  useEffect(() => {
    const scrollToMenu = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a[href$="#our-menus"]');
      if (!link || window.location.pathname !== "/") return;
      setTimeout(() => document.getElementById("our-menus")?.scrollIntoView({ behavior: "smooth" }), 50);
    };
    document.addEventListener("click", scrollToMenu, true);
    return () => document.removeEventListener("click", scrollToMenu, true);
  }, []);

  // Signed-in admin pages get their own sidebar instead of the shop header and footer.
  const isAdmin = /^\/admin(\/(?!login|forgot-password|reset-password)|\/?$)/.test(pathname);

  if (isAdmin) {
    return (
      <QueryClientProvider client={queryClient}>
        <CartProvider>
          <AdminShell>
            <Outlet />
          </AdminShell>
          <Toaster position="top-center" richColors />
        </CartProvider>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <div className="flex min-h-dvh flex-col bg-background">
          {!isMinimalChrome && <SiteHeader />}
          <main className="flex-1">
            <Outlet />
          </main>
          {!isMinimalChrome && <SiteFooter />}
        </div>
        <Toaster position="bottom-center" richColors />
        {!isMinimalChrome && <AiConciergeWidget />}
      </CartProvider>
    </QueryClientProvider>
  );
}
