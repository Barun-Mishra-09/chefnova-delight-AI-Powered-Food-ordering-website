import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { Banknote, CreditCard, Smartphone, Wallet } from "lucide-react";
import toast from "react-hot-toast";
import { useAppStore, useAuthStore, useCartStore, useCelebrationStore, useOrderStore } from "@/stores";
import { UPIPayment } from "@/components/UPIPayment";
import { PayPalCheckout } from "@/components/PayPalCheckout";
import { BackButton } from "@/components/BackButton";
import { PageShell } from "@/components/Shell";


async function sendOrderEmail(order: any, user: any, address: string) {
  try {
    const items = order.items.map((c: any) => ({
      name: c.item.name,
      quantity: c.quantity,
      price: c.item.price,
    }));
    await fetch("https://puhxfczygdalnaaayclt.supabase.co/functions/v1/send-order-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: user?.email,
        name: user?.name || "Foodie",
        orderId: order.id,
        items,
        total: order.total,
        address, paymentMethod: order.paymentMethod, restaurantName: order.restaurant?.name }),
    });
  } catch (e) {
    console.error("Email failed:", e);
  }
}

export const Route = createFileRoute("/checkout")({ component: CheckoutPage });

const METHODS = [
  { id: "card", label: "Credit / Debit Card", icon: CreditCard, sub: "Visa, Mastercard, Rupay, Amex" },
  { id: "upi", label: "UPI", icon: Smartphone, sub: "GPay, PhonePe, Paytm, BHIM" },
  { id: "wallet", label: "ChefNova Wallet", icon: Wallet, sub: "Balance ₹450" },
  { id: "cod", label: "Cash on Delivery", icon: Banknote, sub: "Pay when food arrives" },
  { id: "paypal", label: "PayPal (sandbox)", icon: CreditCard, sub: "International cards" },
];

function CheckoutPage() {
  const navigate = useNavigate();
  const cart = useCartStore();
  const user = useAuthStore((s) => s.user);
  const userLocation = useAppStore((s) => s.userLocation);
  const placeOrder = useOrderStore((s) => s.placeOrder);
  const showCelebration = useCelebrationStore((s) => s.show);

  const [method, setMethod] = useState<string>("upi");
  const [processing, setProcessing] = useState(false);

  if (cart.items.length === 0 || !cart.restaurant) {
    return (
      <PageShell>
        <div className="px-4 pt-6"><BackButton to="/home" /></div>
        <p className="p-8 text-center text-muted-foreground">Your cart is empty.</p>
      </PageShell>
    );
  }

  const total = cart.getTotal();

  async function pay() {
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 2200));
    const order = await placeOrder({
      restaurant: cart.restaurant!,
      items: cart.items,
      subtotal: cart.getSubtotal(),
      deliveryFee: cart.getDeliveryFee(),
      platformFee: cart.getPlatformFee(),
      tax: cart.getTax(),
      discount: cart.getDiscount(),
      tip: cart.tip,
      total,
      paymentMethod: method,
      mode: "delivery",
      address: userLocation.address,
    });
    const isFirst = user?.isFirstOrder;
    showCelebration(isFirst ? "first_order" : "payment", { amount: total, method, orderNumber: order.id, points: 50 });
    await sendOrderEmail(order, user, userLocation.address);
                  cart.clearCart();
    setProcessing(false);
    navigate({ to: "/payment/success", search: { id: order.id, method: method } as any, replace: true });
  }

  return (
    <PageShell>
      <div className="px-4 pt-6"><BackButton to="/cart" /></div>
      <div className="mx-auto max-w-2xl space-y-4 px-4 pb-32 pt-3">
        <h1 className="text-2xl font-extrabold">Checkout</h1>

        <div className="glass rounded-2xl p-4 text-sm">
          <p className="font-semibold">📍 Delivering to</p>
          <p className="mt-1 text-muted-foreground line-clamp-2">{userLocation.address}</p>
        </div>

        <div className="glass rounded-2xl p-4 text-sm">
          <p className="mb-2 font-semibold">Order summary · {cart.items.length} items</p>
          <p className="text-muted-foreground">{cart.items.map((c) => `${c.item.name} ×${c.quantity}`).join(", ")}</p>
          <p className="mt-2 font-bold">Total: ₹{total}</p>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold">Choose payment method</p>
          {METHODS.map((m) => {
            const Icon = m.icon; const active = method === m.id;
            return (
              <button key={m.id} onClick={() => setMethod(m.id)}
                className={`glass flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${active ? "ring-2 ring-primary" : ""}`}>
                <div className={`grid h-10 w-10 place-items-center rounded-full ${active ? "bg-gradient-brand text-white" : "bg-muted"}`}><Icon size={18} /></div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{m.label}</p>
                  <p className="text-[11px] text-muted-foreground">{m.sub}</p>
                </div>
                {active && <span className="bg-gradient-brand grid h-6 w-6 place-items-center rounded-full text-xs font-bold text-white">✓</span>}
              </button>
            );
          })}
        </div>

        {method === "card" && (
          <div className="glass space-y-2 rounded-2xl p-4">
            <input placeholder="Card number" maxLength={19} className="w-full rounded-xl bg-muted p-2.5 text-sm outline-none" />
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="MM/YY" className="rounded-xl bg-muted p-2.5 text-sm outline-none" />
              <input placeholder="CVV" type="password" maxLength={3} className="rounded-xl bg-muted p-2.5 text-sm outline-none" />
            </div>
            <input placeholder="Name on card" className="w-full rounded-xl bg-muted p-2.5 text-sm outline-none" />
          </div>
        )}
        {method === "upi" && (
          <div className="glass rounded-2xl p-4">
            <UPIPayment
              amount={total}
              orderNote={"ChefNova Order for " + (user?.name || "customer")}
              onSuccess={async (utr) => {
                setProcessing(true);
                try {
                  const order = await placeOrder({
                    restaurant: cart.restaurant!,
                    items: cart.items,
                    subtotal: cart.getSubtotal(),
                    deliveryFee: cart.getDeliveryFee(),
                    platformFee: cart.getPlatformFee(),
                    tax: cart.getTax(),
                    discount: cart.getDiscount(),
                    tip: cart.tip,
                    total,
                    paymentMethod: "upi:" + utr,
                    mode: "delivery",
                    address: userLocation.address,
                  });
                  const isFirst = user?.isFirstOrder;
                  showCelebration(isFirst ? "first_order" : "payment", { amount: total, method: "upi", orderNumber: order.id, points: 50 });
                  await sendOrderEmail(order, user, userLocation.address);
                  cart.clearCart();
                  toast.success("Payment confirmed! Order placed.");
                  navigate({ to: "/payment/success", search: { id: order.id, method: method } as any, replace: true });
                } catch (err: any) {
                  toast.error(err?.message || "Order failed");
                  setProcessing(false);
                }
              }}
            />
          </div>
        )}

        {method === "paypal" && (
          <div className="glass rounded-2xl p-4">
            <p className="mb-2 text-xs text-muted-foreground">Complete payment with PayPal (Sandbox)</p>
            <PayPalCheckout
              amount={total}
              onSuccess={async (paymentId) => {
                setProcessing(true);
                try {
                  const order = await placeOrder({
                    restaurant: cart.restaurant!,
                    items: cart.items,
                    subtotal: cart.getSubtotal(),
                    deliveryFee: cart.getDeliveryFee(),
                    platformFee: cart.getPlatformFee(),
                    tax: cart.getTax(),
                    discount: cart.getDiscount(),
                    tip: cart.tip,
                    total,
                    paymentMethod: "paypal:" + paymentId,
                    mode: "delivery",
                    address: userLocation.address,
                  });
                  const isFirst = user?.isFirstOrder;
                  showCelebration(isFirst ? "first_order" : "payment", { amount: total, method: "paypal", orderNumber: order.id, points: 50 });
                  await sendOrderEmail(order, user, userLocation.address);
                  cart.clearCart();
                  toast.success("Payment successful!");
                  navigate({ to: "/payment/success", search: { id: order.id, method: method } as any, replace: true });
                } catch (err: any) {
                  toast.error(err?.message || "Order failed");
                  setProcessing(false);
                }
              }}
              onError={(err) => toast.error(err)}
            />
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-20 z-30 border-t border-border bg-background/95 p-3 backdrop-blur">
        <button disabled={processing} style={{ display: (method === "paypal" || method === "upi") ? "none" : "block" }} onClick={pay}
          className="bg-gradient-brand w-full rounded-xl py-3 font-bold text-white shadow-lg disabled:opacity-60">
          {processing ? (method === "cod" ? "Placing your order..." : "Processing payment...") : (method === "cod" ? ("Place Order - Rs " + total) : ("Pay Rs " + total))}
        </button>
      </div>

      {processing && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/70 backdrop-blur-md">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
            className="text-5xl">👨‍🍳</motion.div>
          <p className="mt-4 text-lg font-bold text-white">{method === "cod" ? "Placing your order..." : "Processing your payment..."}</p>
          <p className="mt-1 text-xs text-white/70">{method === "cod" ? "Preparing � Notifying restaurant � Confirming" : "Validating � Charging � Confirming"}</p>
        </div>
      )}
    </PageShell>
  );
}
