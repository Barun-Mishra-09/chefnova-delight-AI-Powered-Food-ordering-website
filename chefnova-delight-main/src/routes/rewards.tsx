import { createFileRoute } from "@tanstack/react-router";
import { Crown, Sparkles, Trophy } from "lucide-react";
import { useOrderStore } from "@/stores";
import { PageShell } from "@/components/Shell";
import { PageHeader } from "@/components/PageHeader";
import toast from "react-hot-toast";

export const Route = createFileRoute("/rewards")({
  head: () => ({ meta: [{ title: "Rewards — ChefNova" }] }),
  component: RewardsPage,
});

const TIERS = [
  { name: "Silver", min: 0,    color: "text-slate-300" },
  { name: "Gold",   min: 500,  color: "text-amber-400" },
  { name: "Platinum", min: 1500, color: "text-cyan-300" },
  { name: "Diamond",  min: 3000, color: "text-fuchsia-300" },
];

const REWARDS = [
  { id: "r1", cost: 200,  title: "₹50 off next order",     desc: "Applies at checkout" },
  { id: "r2", cost: 500,  title: "Free delivery for 7 days", desc: "Auto-applied" },
  { id: "r3", cost: 800,  title: "Free dessert",             desc: "On orders above ₹399" },
  { id: "r4", cost: 1500, title: "₹250 wallet credit",       desc: "Redeem anytime" },
];

function RewardsPage() {
  const history = useOrderStore((s) => s.history);
  const points = history.length * 50 + 120;
  const currentTier = [...TIERS].reverse().find((t) => points >= t.min) ?? TIERS[0];
  const nextTier = TIERS[TIERS.findIndex((t) => t.name === currentTier.name) + 1];
  const pct = nextTier ? Math.min(100, ((points - currentTier.min) / (nextTier.min - currentTier.min)) * 100) : 100;

  return (
    <PageShell>
      <PageHeader title="Rewards" />
      <div className="mx-auto max-w-2xl space-y-5 px-4 py-4">
        <div className="rounded-2xl border border-border bg-gradient-to-br from-amber-500/10 via-card to-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Your points</p>
              <p className="mt-1 text-4xl font-bold">{points.toLocaleString()}</p>
              <p className={`mt-1 flex items-center gap-1 text-sm font-medium ${currentTier.color}`}>
                <Crown size={14} /> {currentTier.name} member
              </p>
            </div>
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
              <Trophy size={28} />
            </div>
          </div>
          {nextTier && (
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
                <span>{currentTier.name}</span>
                <span>{nextTier.min - points} pts to {nextTier.name}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-background">
                <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-primary" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )}
        </div>

        <section>
          <h3 className="mb-3 flex items-center gap-1.5 px-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            <Sparkles size={12} /> Redeem rewards
          </h3>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {REWARDS.map((r) => {
              const affordable = points >= r.cost;
              return (
                <li key={r.id} className="flex flex-col rounded-2xl border border-border bg-card p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold text-primary">{r.cost} pts</span>
                    {affordable && <span className="text-[11px] font-medium text-success">Available</span>}
                  </div>
                  <p className="text-sm font-semibold">{r.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{r.desc}</p>
                  <button
                    disabled={!affordable}
                    onClick={() => toast.success(`Redeemed: ${r.title}`)}
                    className="mt-3 rounded-full bg-primary py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-40"
                  >
                    {affordable ? "Redeem" : `Need ${r.cost - points} more`}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold">How you earn</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>• 50 points per order</li>
            <li>• 100 bonus points on referrals</li>
            <li>• 2× points on weekends</li>
            <li>• 500 bonus points every tier upgrade</li>
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
