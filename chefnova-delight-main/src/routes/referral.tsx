import { createFileRoute } from "@tanstack/react-router";
import { Copy, Share2, Users, Gift } from "lucide-react";
import { useAuthStore } from "@/stores";
import { PageShell } from "@/components/Shell";
import { PageHeader } from "@/components/PageHeader";
import toast from "react-hot-toast";

export const Route = createFileRoute("/referral")({
  head: () => ({ meta: [{ title: "Invite friends — ChefNova" }] }),
  component: ReferralPage,
});

function ReferralPage() {
  const user = useAuthStore((s) => s.user);
  const code = (user?.name?.replace(/[^a-z]/gi, "").slice(0, 5).toUpperCase() || "FOODIE") + "100";
  const link = typeof window !== "undefined" ? `${window.location.origin}/?ref=${code}` : `/?ref=${code}`;

  const copy = (text: string, label: string) => { navigator.clipboard.writeText(text); toast.success(`${label} copied`); };
  const share = async () => {
    if (typeof navigator !== "undefined" && (navigator as any).share) {
      try { await (navigator as any).share({ title: "ChefNova", text: `Get ₹100 off your first order with code ${code}`, url: link }); }
      catch { /* dismissed */ }
    } else copy(link, "Link");
  };

  return (
    <PageShell>
      <PageHeader title="Invite friends" />
      <div className="mx-auto max-w-2xl space-y-5 px-4 py-4">
        <div className="rounded-2xl border border-border bg-gradient-to-br from-primary/15 via-card to-card p-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <Gift size={26} />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Give ₹100. Get ₹100.</h2>
          <p className="mt-1 text-sm text-muted-foreground">Your friend gets ₹100 off. You get ₹100 credit after their first order.</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Your referral code</p>
          <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-background p-4">
            <p className="font-mono text-2xl font-bold tracking-widest">{code}</p>
            <button onClick={() => copy(code, "Code")} className="rounded-full border border-border p-2 hover:bg-accent"><Copy size={16} /></button>
          </div>
          <button onClick={share} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground">
            <Share2 size={16} /> Share invite link
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { k: "Invited", v: 0, icon: Users },
            { k: "Joined",  v: 0, icon: Gift },
            { k: "Earned",  v: "₹0", icon: Gift },
          ].map((s) => (
            <div key={s.k} className="rounded-2xl border border-border bg-card p-4 text-center">
              <s.icon size={16} className="mx-auto text-primary" />
              <p className="mt-1.5 text-lg font-semibold">{s.v}</p>
              <p className="text-[11px] text-muted-foreground">{s.k}</p>
            </div>
          ))}
        </div>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold">How it works</h3>
          <ol className="mt-3 space-y-3 text-sm">
            {["Share your code or link with friends", "They sign up and apply your code at checkout", "Your friend gets ₹100 off — you get ₹100 credit"].map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">{i + 1}</span>
                <span className="text-muted-foreground">{s}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </PageShell>
  );
}
