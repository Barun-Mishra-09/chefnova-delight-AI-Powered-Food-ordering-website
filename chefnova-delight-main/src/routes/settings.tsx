import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Moon, Sun, Bell, Globe, Shield, HelpCircle, MessageSquare, FileText, LogOut, ChevronRight } from "lucide-react";
import { useAppStore, useAuthStore } from "@/stores";
import { PageShell } from "@/components/Shell";
import { PageHeader } from "@/components/PageHeader";
import toast from "react-hot-toast";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — ChefNova" }] }),
  component: SettingsPage,
});

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 rounded-full transition ${on ? "bg-primary" : "bg-border"}`}
      aria-pressed={on}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-5" : "left-0.5"}`} />
    </button>
  );
}

function SettingsPage() {
  const nav = useNavigate();
  const { theme, toggleTheme } = useAppStore();
  const { user, logout, updateProfile } = useAuthStore();

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [prefs, setPrefs] = useState({ orderUpdates: true, offers: true, ai: false });
  const [lang, setLang] = useState("English");

  const saveProfile = () => {
    if (!name.trim()) return toast.error("Name required");
    updateProfile({ name, email, phone });
    toast.success("Profile updated");
  };

  return (
    <PageShell>
      <PageHeader title="Settings" />
      <div className="mx-auto max-w-2xl space-y-5 px-4 py-4">
        <section className="rounded-2xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold">Profile</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="col-span-2 rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary/50" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" className="col-span-2 rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary/50" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="col-span-2 rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary/50" />
          </div>
          <div className="mt-3 flex justify-end">
            <button onClick={saveProfile} className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground">Save</button>
          </div>
        </section>

        <section>
          <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Preferences</h3>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            <li className="flex items-center gap-3 p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-background text-primary">
                {theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}
              </span>
              <span className="flex-1 text-sm font-medium">Dark mode</span>
              <Toggle on={theme === "dark"} onChange={toggleTheme} />
            </li>
            <li className="flex items-center gap-3 p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-background text-primary"><Globe size={16} /></span>
              <span className="flex-1 text-sm font-medium">Language</span>
              <select value={lang} onChange={(e) => setLang(e.target.value)} className="rounded-lg border border-border bg-background px-2 py-1 text-sm">
                {["English", "हिंदी", "தமிழ்", "తెలుగు"].map((l) => <option key={l}>{l}</option>)}
              </select>
            </li>
          </ul>
        </section>

        <section>
          <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Notifications</h3>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {([
              ["orderUpdates", "Order updates", "Live tracking & delivery"],
              ["offers", "Offers & deals", "Personalised coupons"],
              ["ai", "AI recommendations", "Smart daily picks"],
            ] as const).map(([k, l, s]) => (
              <li key={k} className="flex items-center gap-3 p-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-background text-primary"><Bell size={16} /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{l}</p>
                  <p className="text-xs text-muted-foreground">{s}</p>
                </div>
                <Toggle on={prefs[k]} onChange={(v) => setPrefs((p) => ({ ...p, [k]: v }))} />
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Support & legal</h3>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {[
              { icon: HelpCircle, l: "Help center" },
              { icon: MessageSquare, l: "Contact support" },
              { icon: Shield, l: "Privacy policy" },
              { icon: FileText, l: "Terms of service" },
            ].map((it) => (
              <li key={it.l}>
                <button onClick={() => toast(`${it.l} — coming soon`)} className="flex w-full items-center gap-3 p-4 text-left hover:bg-accent">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-background text-primary"><it.icon size={16} /></span>
                  <span className="flex-1 text-sm font-medium">{it.l}</span>
                  <ChevronRight size={16} className="text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <button
          onClick={() => { logout(); toast.success("Signed out"); nav({ to: "/auth/login", replace: true }); }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 py-3 text-sm font-semibold text-destructive hover:bg-destructive/15"
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </PageShell>
  );
}
