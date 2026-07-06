import { createFileRoute } from "@tanstack/react-router";
import { Copy, Ticket, Check } from "lucide-react";
import { coupons } from "@/lib/seed";
import { useCartStore } from "@/stores";
import { PageShell } from "@/components/Shell";
import { PageHeader } from "@/components/PageHeader";
import toast from "react-hot-toast";

export const Route = createFileRoute("/coupons")({
  head: () => ({ meta: [{ title: "Coupons — ChefNova" }] }),
  component: CouponsPage,
});

function CouponsPage() {
  const applied = useCartStore((s) => s.coupon);
  const applyCoupon = useCartStore((s) => s.applyCoupon);

  const copy = (code: string) => { navigator.clipboard.writeText(code); toast.success(`Copied ${code}`); };
  const apply = (code: string) => {
    const err = applyCoupon(code);
    if (err) toast.error(err);
    else toast.success(`Applied ${code}`);
  };

  return (
    <PageShell>
      <PageHeader title="Coupons & offers" subtitle={`${coupons.length} available`} />
      <div className="mx-auto max-w-2xl space-y-3 px-4 py-4">
        {coupons.map((c) => {
          const isApplied = applied?.code === c.code;
          return (
            <div key={c.code} className="relative overflow-hidden rounded-2xl border border-border bg-card">
              <div className="flex gap-4 p-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Ticket size={24} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{c.description}</p>
                    {isApplied && <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-semibold text-success"><Check size={10} /> Applied</span>}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">Valid until {new Date(c.validUntil).toLocaleDateString()}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">Min order ₹{c.minOrder}</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-border bg-background/50 px-4 py-2.5">
                <button onClick={() => copy(c.code)} className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold hover:text-primary">
                  {c.code} <Copy size={12} />
                </button>
                <button
                  onClick={() => apply(c.code)}
                  disabled={isApplied}
                  className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50"
                >
                  {isApplied ? "Applied" : "Apply"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </PageShell>
  );
}
