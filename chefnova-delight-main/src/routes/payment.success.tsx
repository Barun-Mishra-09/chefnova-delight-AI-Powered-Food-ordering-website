import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useOrderStore } from "@/stores";
import toast from "react-hot-toast";

export const Route = createFileRoute("/payment/success")({
  validateSearch: (s: Record<string, unknown>) => ({
    id: (s.id as string) ?? "",
    method: (s.method as string) ?? "card",
  }),
  component: PaymentSuccess,
});

function PaymentSuccess() {
  const { id, method } = useSearch({ from: "/payment/success" });
  const order = useOrderStore((s) => s.history.find((o) => o.id === id) ?? s.current);
  const isCod = method === "cod";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 220 }}
        className="grid h-24 w-24 place-items-center rounded-full bg-green-500/15"
      >
        <motion.svg
          width="60"
          height="60"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-green-500"
        >
          <motion.path
            d="M5 12l5 5 9-11"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.7 }}
          />
        </motion.svg>
      </motion.div>

      <h1 className="text-gradient-brand mt-5 text-3xl font-extrabold">
        {isCod ? "Order Placed! 🎉" : "Payment Successful! 🎉"}
      </h1>

      {order && (
        <>
          <p className="mt-1 text-sm text-muted-foreground">
            Estimated delivery in {order.restaurant?.deliveryMins ?? 30} mins
          </p>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(order.id);
              toast.success("Order ID copied");
            }}
            className="glass mt-3 rounded-xl px-3 py-1.5 text-xs font-mono"
          >
            Order # {order.id}
          </button>
          <p className="mt-2 text-sm">
            {isCod ? (
              <>
                <span className="font-bold text-primary">₹{order.total}</span>{" "}
                <span className="text-muted-foreground">to pay on delivery 💵</span>
              </>
            ) : (
              <>
                <span className="font-bold">₹{order.total}</span>{" "}
                <span className="text-muted-foreground">
                  paid via <span className="font-semibold capitalize">{order.paymentMethod?.split(":")[0]}</span>
                </span>
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">+50 loyalty points 🏆</p>
        </>
      )}

      <div className="mt-8 flex w-full max-w-xs flex-col gap-2">
        {order && (
          <Link
            to="/tracking/$orderId"
            params={{ orderId: order.id }}
            className="bg-gradient-brand rounded-xl py-3 text-sm font-bold text-white shadow-lg"
          >
            Track Order
          </Link>
        )}
        <Link
          to="/home"
          className="rounded-xl border border-border bg-card py-3 text-sm font-semibold"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
