import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet, createRootRouteWithContext, useRouter, HeadContent, Scripts, useRouterState,
} from "@tanstack/react-router";
import { AnimatePresence } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { useEffect } from "react";

import appCss from "../styles.css?url";
import { CelebrationPopup } from "@/components/CelebrationPopup";
import { BottomNav } from "@/components/BottomNav";
import { AIChat } from "@/components/AIChat";
import { OfflineBanner } from "@/components/OfflineBanner";
import { useAppStore } from "@/stores";
import { syncMenuToSupabase } from "@/lib/syncMenuToSupabase";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useProactiveAI } from "@/hooks/useProactiveAI";
import { useWeather } from "@/hooks/useWeather";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="text-7xl">🗺️</div>
        <h1 className="mt-4 text-4xl font-bold text-gradient-brand">404</h1>
        <h2 className="mt-2 text-xl font-semibold text-foreground">Looks like this page took a wrong turn</h2>
        <p className="mt-2 text-sm text-muted-foreground">The page you're looking for doesn't exist.</p>
        <a href="/home" className="bg-gradient-brand mt-6 inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg">
          Back to Home
        </a>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="text-6xl">😵‍💫</div>
        <h1 className="mt-4 text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => { router.invalidate(); reset(); }} className="bg-gradient-brand rounded-xl px-4 py-2 text-sm font-semibold text-white">Try again</button>
          <a href="/home" className="rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-accent">Go home</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "ChefNova — Premium Food, Delivered" },
      { name: "description", content: "ChefNova — Order delicious food for delivery or book a table for dine-in." },
      { name: "theme-color", content: "#0F0A06" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" },
      { rel: "stylesheet", href: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const theme = useAppStore((s) => s.theme);

  syncMenuToSupabase();
  useGeolocation();
  useProactiveAI();
  useWeather();

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("light", theme === "light");
    document.documentElement.classList.toggle("dark", theme !== "light");
  }, [theme]);

  return (
    <QueryClientProvider client={queryClient}>
      <OfflineBanner />
      <AnimatePresence mode="wait" initial={false}>
        <div key={path} className="min-h-screen bg-background text-foreground">
          <Outlet />
        </div>
      </AnimatePresence>
      <BottomNav />
      <AIChat />
      <CelebrationPopup />
      <Toaster position="top-center" toastOptions={{
        style: { background: "rgba(26,20,16,0.95)", color: "#fff", border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(12px)" },
      }} />
    </QueryClientProvider>
  );
}
