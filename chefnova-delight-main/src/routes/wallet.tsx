import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Gift, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { useOrderStore } from "@/stores";
import { PageShell } from "@/components/Shell";
import { PageHeader } from "@/components/PageHeader";
import toast from "react-hot-toast";

export const Route = createFileRoute("/wallet")({
  head: () => ({ meta: [{ title: "Wallet — ChefNova" }] }),
  component: WalletPage,
});

function WalletPage() {
  const history = useOrderStore((s) => s.history);
  const [topups, setTopups] = useState<{ id: string; amount: number; time: string }[]>([
    { id: "t1", amount: 500, time: new Date(Date.now() - 86400000 * 3).toISOString() },
  ]);

  const spent = useMemo(() => history.reduce((s, o) => (o.paymentMethod === "Wallet" ? s + o.total : s), 0), [history]);
  const added = topups.reduce((s, t) => s + t.amount, 0) + 250;
  const balance = Math.max(0, added - spent);

  const topUp = (n: number) => {
    setTopups((prev) => [...prev, { id: "t" + Date.now(), amount: n, time: new Date().toISOString() }]);
    toast.success(`₹${n} added to wallet`);
  };

  const tx = [
    ...topups.map((t) => ({ id: t.id, kind: "credit" as const, label: "Wallet top-up", amount: t.amount, time: t.time })),
    { id: "welcome", kind: "credit" as const, label: "Welcome bonus", amount: 250, time: new Date(Date.now() - 86400000 * 7).toISOString() },
    ...history.filter((o) => o.paymentMethod === "Wallet").map((o) => ({ id: o.id, kind: "debit" as const, label: `Order ${o.id}`, amount: o.total, time: o.createdAt })),
  ].sort((a, b) => +new Date(b.time) - +new Date(a.time));

  return (
    <PageShell>
      <PageHeader title="Wallet & gift cards" />
      <div className="mx-auto max-w-2xl space-y-5 px-4 py-4">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/15 via-card to-card p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Wallet balance</p>
              <p className="mt-1 text-4xl font-bold">₹{balance}</p>
              <p className="mt-1 text-xs text-muted-foreground">Instantly usable at checkout</p>
            </div>
            <div className="rounded-xl bg-primary/15 p-3 text-primary"><Gift size={20} /></div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {[100, 200, 500, 1000].map((n) => (
              <button key={n} onClick={() => topUp(n)} className="rounded-full border border-border bg-background/60 px-3 py-1.5 text-sm font-medium hover:border-primary/40">
                + ₹{n}
              </button>
            ))}
            <button onClick={() => topUp(2000)} className="ml-auto inline-flex items-center gap-1 rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground">
              <Plus size={14} /> Top up
            </button>
          </div>
        </div>

        <section>
          <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Transactions</h3>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {tx.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">No transactions yet</li>}
            {tx.map((t) => (
              <li key={t.id} className="flex items-center gap-3 p-4">
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${t.kind === "credit" ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
                  {t.kind === "credit" ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{t.label}</p>
                  <p className="text-xs text-muted-foreground">{new Date(t.time).toLocaleString()}</p>
                </div>
                <span className={`text-sm font-semibold ${t.kind === "credit" ? "text-success" : "text-destructive"}`}>
                  {t.kind === "credit" ? "+" : "−"} ₹{t.amount}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
