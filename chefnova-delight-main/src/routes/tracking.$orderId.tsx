import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Phone, MessageCircle } from "lucide-react";
import { useOrderStore } from "@/stores";
import { BackButton } from "@/components/BackButton";
import { PageShell } from "@/components/Shell";

export const Route = createFileRoute("/tracking/$orderId")({ component: Tracking });

const STEPS = [
  { key: "placed", label: "Order Placed", icon: "✅" },
  { key: "confirmed", label: "Restaurant Confirmed", icon: "✅" },
  { key: "preparing", label: "Preparing Food", icon: "🔥" },
  { key: "ready", label: "Food Ready", icon: "⏳" },
  { key: "picked", label: "Picked Up", icon: "🛵" },
  { key: "ontheway", label: "On the Way", icon: "📍" },
  { key: "delivered", label: "Delivered", icon: "🏠" },
] as const;

function Tracking() {
  const { orderId } = Route.useParams();
  const order = useOrderStore((s) => s.history.find((o) => o.id === orderId) ?? s.current);
  const advance = useOrderStore((s) => s.advance);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!order || order.status === "delivered" || order.status === "cancelled") return;
    const i = setInterval(() => { advance(order.id); setTick((t) => t + 1); }, 30000);
    return () => clearInterval(i);
  }, [order?.id, order?.status, advance]);

  if (!order) {
    return (
      <PageShell>
        <div className="px-4 pt-6"><BackButton to="/home" /></div>
        <p className="p-8 text-center text-muted-foreground">Order not found.</p>
      </PageShell>
    );
  }

  const activeIdx = STEPS.findIndex((s) => s.key === order.status);
  const eta = Math.max(5, order.restaurant.deliveryMins - tick * 0.5);

  return (
    <PageShell>
      <div className="relative h-72 bg-gradient-to-br from-orange-400 via-amber-300 to-yellow-200">
        <div className="absolute left-4 top-4 z-10"><BackButton to="/home" /></div>
        <div className="absolute inset-0 grid place-items-center">
          <motion.div animate={{ x: [0, 80, -40, 0], y: [0, -20, 10, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} className="text-6xl">🛵</motion.div>
        </div>
        <div className="absolute bottom-2 right-4 rounded-full bg-black/40 px-3 py-1 text-[10px] font-semibold text-white">Live map preview</div>
      </div>

      <div className="mx-auto max-w-2xl space-y-4 px-4 pt-4 pb-10">
        <div className="glass rounded-2xl p-4">
          <p className="text-xs text-muted-foreground">Estimated arrival</p>
          <p className="text-gradient-brand text-3xl font-extrabold">{Math.ceil(eta)} min</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="bg-gradient-brand h-full transition-all" style={{ width: `${Math.min(100, (activeIdx + 1) * 14)}%` }} />
          </div>
        </div>

        <div className="glass rounded-2xl p-4">
          <p className="mb-3 text-sm font-semibold">Order timeline</p>
          <div className="space-y-2">
            {STEPS.map((s, i) => {
              const done = i < activeIdx; const active = i === activeIdx;
              return (
                <div key={s.key} className="flex items-center gap-3">
                  <motion.div animate={active ? { scale: [1, 1.2, 1] } : {}} transition={{ repeat: Infinity, duration: 1.4 }}
                    className={`grid h-8 w-8 place-items-center rounded-full text-sm ${done ? "bg-green-600 text-white" : active ? "bg-gradient-brand text-white" : "bg-muted text-muted-foreground"}`}>
                    {done ? "✓" : s.icon}
                  </motion.div>
                  <span className={`text-sm ${active ? "font-bold text-foreground" : done ? "text-muted-foreground line-through" : "text-muted-foreground"}`}>{s.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {activeIdx >= 4 && (
          <div className="glass rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-brand grid h-12 w-12 place-items-center rounded-full text-white font-bold">RK</div>
              <div className="flex-1">
                <p className="font-semibold">Rajesh Kumar</p>
                <p className="text-[11px] text-muted-foreground">⭐ 4.8 · 1234 deliveries · Honda Activa</p>
              </div>
              <a href="tel:+919999999999" className="grid h-10 w-10 place-items-center rounded-full bg-green-600 text-white"><Phone size={16} /></a>
              <button className="grid h-10 w-10 place-items-center rounded-full bg-blue-600 text-white"><MessageCircle size={16} /></button>
            </div>
          </div>
        )}

        <Link to="/home" className="bg-gradient-brand block rounded-xl py-3 text-center font-bold text-white">Back to Home</Link>
      </div>
    </PageShell>
  );
}
