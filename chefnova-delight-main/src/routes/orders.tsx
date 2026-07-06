import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Package, Clock, CheckCircle2, XCircle, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { useOrderStore } from "@/stores";
import { PageShell } from "@/components/Shell";
import { PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/orders")({
  head: () => ({ meta: [{ title: "Your Orders" }] }),
  component: OrdersPage,
});

function OrdersPage() {
  const { history, loadOrders, cancel } = useOrderStore();
  const [tab, setTab] = useState<"active" | "past">("active");
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    loadOrders();
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const active = history.filter((o) => !["delivered", "cancelled"].includes(o.status));
  const past = history.filter((o) => ["delivered", "cancelled"].includes(o.status));
  const list = tab === "active" ? active : past;

  async function handleCancel(id: string) {
    if (!confirm("Cancel this order?")) return;
    try {
      await cancel(id);
      toast.success("Order cancelled");
    } catch (e: any) {
      toast.error(e.message || "Failed");
    }
  }

  async function handleRemove(id: string) {
    if (!confirm("Remove this order from your history?")) return;
    try {
      const { supabase } = await import("@/lib/supabase/client");
      await supabase.from("orders").delete().filter("items->>orderId", "eq", id);
      await loadOrders();
      toast.success("Removed");
    } catch (e: any) {
      toast.error(e.message || "Failed");
    }
  }

  function canCancel(createdAt: string) {
    return (now - new Date(createdAt).getTime()) < 5 * 60 * 1000;
  }

  function timeLeft(createdAt: string) {
    const secs = Math.max(0, Math.floor((5 * 60 * 1000 - (now - new Date(createdAt).getTime())) / 1000));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m + "m " + s + "s";
  }

  const statusColor: Record<string, string> = {
    placed: "bg-blue-500/10 text-blue-400",
    confirmed: "bg-blue-500/10 text-blue-400",
    preparing: "bg-yellow-500/10 text-yellow-400",
    ready: "bg-yellow-500/10 text-yellow-400",
    picked: "bg-purple-500/10 text-purple-400",
    ontheway: "bg-purple-500/10 text-purple-400",
    delivered: "bg-green-500/10 text-green-400",
    cancelled: "bg-red-500/10 text-red-400",
  };

  return (
    <PageShell>
      <PageHeader title="Your Orders" />
      <div className="mx-auto max-w-2xl px-4">
        <div className="glass mb-4 grid grid-cols-2 gap-1 rounded-full p-1">
          {(["active", "past"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={"relative rounded-full py-2 text-sm font-medium " + (tab === t ? "text-white" : "text-muted-foreground")}
            >
              {tab === t && <motion.span layoutId="ordertab" className="bg-gradient-brand absolute inset-0 rounded-full" />}
              <span className="relative capitalize">{t} ({t === "active" ? active.length : past.length})</span>
            </button>
          ))}
        </div>

        <div className="space-y-3 pb-32">
          {list.length === 0 ? (
            <div className="glass rounded-2xl p-8 text-center">
              <Package size={40} className="mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No {tab} orders</p>
              <Link to="/home" className="bg-gradient-brand mt-4 inline-block rounded-xl px-5 py-2.5 text-sm font-semibold text-white">
                Browse restaurants
              </Link>
            </div>
          ) : (
            list.map((o) => (
              <motion.div
                key={o.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-2xl border border-border p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm">{o.restaurant?.name || "Restaurant"}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {o.id} • {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <span className={"rounded-full px-2.5 py-1 text-[10px] font-bold uppercase " + (statusColor[o.status] || "bg-muted")}>
                    {o.status}
                  </span>
                </div>

                <div className="mt-2 text-xs text-muted-foreground line-clamp-1">
                  {o.items.map((c: any) => c.item?.name + " x" + c.quantity).join(", ")}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                  <span className="font-bold text-primary">₹{o.total}</span>
                  <div className="flex items-center gap-2">
                    <Link
                      to="/tracking/$orderId"
                      params={{ orderId: o.id }}
                      className="rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"
                    >
                      Track
                    </Link>
                    {tab === "active" && canCancel(o.createdAt) && o.status === "placed" && (
                      <button
                        onClick={() => handleCancel(o.id)}
                        className="flex items-center gap-1 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive"
                      >
                        <X size={12} /> Cancel ({timeLeft(o.createdAt)})
                      </button>
                    )}
                    {tab === "past" && (
                      <button
                        onClick={() => handleRemove(o.id)}
                        className="grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </PageShell>
  );
}
