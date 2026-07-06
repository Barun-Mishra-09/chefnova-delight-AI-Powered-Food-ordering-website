import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { BackButton } from "@/components/BackButton";

export const Route = createFileRoute("/payment/failed")({ component: PaymentFailed });

function PaymentFailed() {
  return (
    <div className="min-h-screen px-4 pt-6">
      <BackButton to="/checkout" />
      <div className="mt-12 flex flex-col items-center text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="grid h-24 w-24 place-items-center rounded-full bg-red-500/15 text-5xl text-red-500">✕</motion.div>
        <h1 className="mt-5 text-2xl font-bold">Payment Failed 😔</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your card was declined. No money was charged.</p>
        <div className="mt-6 flex gap-3">
          <Link to="/checkout" className="bg-gradient-brand rounded-xl px-5 py-2.5 text-sm font-bold text-white">Try Again</Link>
          <Link to="/cart" className="rounded-xl border border-border px-5 py-2.5 text-sm font-bold">Edit Cart</Link>
        </div>
      </div>
    </div>
  );
}
