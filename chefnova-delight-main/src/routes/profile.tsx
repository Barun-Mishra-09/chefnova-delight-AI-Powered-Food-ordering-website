import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronRight, MapPin, CreditCard, Heart, Bell, Gift, Wallet, HelpCircle, Settings, LogOut, Ticket, Users, Package, Star } from "lucide-react";
import { useAuthStore, useOrderStore } from "@/stores";
import { PageShell } from "@/components/Shell";
import { CloudinaryUpload } from "@/components/CloudinaryUpload";
import { PageHeader } from "@/components/PageHeader";
import toast from "react-hot-toast";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — ChefNova" }] }),
  component: ProfilePage,
});

const groups: { title: string; items: { to: string; label: string; icon: any; sub?: string }[] }[] = [
  {
    title: "Orders",
    items: [
      { to: "/orders", label: "Your orders", icon: Package },
      { to: "/favorites", label: "Favorites", icon: Heart },
    ],
  },
  {
    title: "Rewards & payments",
    items: [
      { to: "/rewards", label: "Rewards", icon: Gift, sub: "Earn points on every order" },
      { to: "/wallet", label: "Wallet & gift cards", icon: Wallet },
      { to: "/coupons", label: "Coupons", icon: Ticket },
      { to: "/referral", label: "Invite friends", icon: Users, sub: "Give ₹100, get ₹100" },
    ],
  },
  {
    title: "Account",
    items: [
      { to: "/addresses", label: "Saved addresses", icon: MapPin },
      { to: "/settings", label: "Payment methods", icon: CreditCard },
      { to: "/notifications", label: "Notifications", icon: Bell },
      { to: "/settings", label: "Settings", icon: Settings },
      { to: "/settings", label: "Help & support", icon: HelpCircle },
    ],
  },
];

function ProfilePage() {
  const nav = useNavigate();
  const { user, logout } = useAuthStore();
  const history = useOrderStore((s) => s.history);

  const stats = [
    { label: "Orders", value: history.length, icon: Package },
    { label: "Reviews", value: history.filter((o) => o.rated).length, icon: Star },
    { label: "Points", value: history.length * 50, icon: Gift },
  ];

  return (
    <PageShell>
      <PageHeader title="Profile" />
      <div className="mx-auto max-w-2xl space-y-5 px-4 py-4">
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center gap-4">
            <div className="shrink-0"><CloudinaryUpload currentUrl={user?.avatar} fallback={user?.name?.[0]?.toUpperCase() ?? "G"} size={64} onUploaded={async (url) => { await useAuthStore.getState().updateProfile({ avatar: url }); }} /></div><div style={{display:"none"}}>
              {user?.name?.[0]?.toUpperCase() ?? "G"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold">{user?.name ?? "Guest"}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.email ?? "Sign in for full experience"}</p>
            </div>
            <Link to="/settings" className="rounded-full border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent">
              Edit
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-background p-3 text-center">
                <s.icon size={16} className="mx-auto text-primary" />
                <p className="mt-1.5 text-lg font-semibold">{s.value}</p>
                <p className="text-[11px] text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {groups.map((g) => (
          <section key={g.title}>
            <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{g.title}</h3>
            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {g.items.map((it) => (
                <li key={it.label}>
                  <Link to={it.to as any} className="flex items-center gap-3 p-4 transition hover:bg-accent">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-background text-primary"><it.icon size={16} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{it.label}</span>
                      {it.sub && <span className="block text-xs text-muted-foreground">{it.sub}</span>}
                    </span>
                    <ChevronRight size={16} className="text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <button
          onClick={() => { logout(); toast.success("Signed out"); nav({ to: "/auth/login", replace: true }); }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 py-3 text-sm font-semibold text-destructive hover:bg-destructive/15"
        >
          <LogOut size={16} /> Sign out
        </button>
        <p className="pb-4 text-center text-[11px] text-muted-foreground">ChefNova v1.0.0 • Made with care</p>
      </div>
    </PageShell>
  );
}
