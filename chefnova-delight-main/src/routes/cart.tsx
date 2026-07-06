import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Minus, Plus, Trash2, Tag, ChevronRight, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import { useAppStore, useCartStore } from "@/stores";
import { BackButton } from "@/components/BackButton";
import { PageShell } from "@/components/Shell";
import { coupons as ALL_COUPONS } from "@/lib/seed";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart" }] }),
  component: CartPage,
});

function CartPage() {
  const navigate = useNavigate();
  const cart = useCartStore();
  const userLocation = useAppStore((s) => s.userLocation);
  const [couponInput, setCouponInput] = useState("");
  const [showCoupons, setShowCoupons] = useState(false);

  const subtotal = cart.getSubtotal();
  const deliveryFee = cart.getDeliveryFee();
  const platformFee = cart.getPlatformFee();
  const tax = cart.getTax();
  const discount = cart.getDiscount();
  const total = cart.getTotal();

  function applyCoupon(code: string) {
    const err = cart.applyCoupon(code);
    if (err) toast.error(err);
    else { toast.success("Coupon applied!"); setCouponInput(""); setShowCoupons(false); }
  }

  if (cart.items.length === 0) {
    return (
      <PageShell>
        <div className="px-4 pt-6"><BackButton to="/home" /></div>
        <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
          <div className="text-7xl">🛒</div>
          <h2 className="mt-4 text-2xl font-bold">Your cart is empty</h2>
          <p className="mt-2 text-sm text-muted-foreground">Add some delicious items to get started</p>
          <Link to="/home" className="bg-gradient-brand mt-6 rounded-xl px-6 py-3 text-sm font-bold text-white shadow-lg">
            Browse Restaurants
          </Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="px-4 pt-6"><BackButton to="/home" /></div>
      <div className="mx-auto max-w-2xl space-y-4 px-4 pb-40 pt-3">
        <div>
          <h1 className="text-2xl font-extrabold">Your Cart</h1>
          {cart.restaurant && (
            <p className="mt-1 text-sm text-muted-foreground">
              From <span className="font-semibold text-foreground">{cart.restaurant.name}</span>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <AnimatePresence>
            {cart.items.map((c) => (
              <motion.div
                key={c.lineId}
                layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                className="glass flex items-center gap-3 rounded-2xl p-3"
              >
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-muted text-2xl">
                  {c.item.veg ? "🥗" : "🍗"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold line-clamp-1">{c.item.name}</p>
                  <p className="text-xs text-muted-foreground">₹{c.item.price} each</p>
                  {c.customizationText && <p className="mt-0.5 text-[10px] text-muted-foreground line-clamp-1">{c.customizationText}</p>}
                </div>
                <div className="flex items-center gap-1 rounded-full bg-muted p-0.5">
                  <button onClick={() => cart.updateQuantity(c.lineId, c.quantity - 1)} className="grid h-7 w-7 place-items-center rounded-full bg-background">
                    <Minus size={12} />
                  </button>
                  <span className="min-w-6 text-center text-sm font-semibold">{c.quantity}</span>
                  <button onClick={() => cart.updateQuantity(c.lineId, c.quantity + 1)} className="bg-gradient-brand grid h-7 w-7 place-items-center rounded-full text-white">
                    <Plus size={12} />
                  </button>
                </div>
                <p className="w-16 text-right text-sm font-bold">₹{c.item.price * c.quantity}</p>
                <button onClick={() => cart.removeItem(c.lineId)} className="grid h-8 w-8 place-items-center text-destructive">
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Coupons */}
        <div className="glass rounded-2xl p-4">
          <div className="mb-2 flex items-center gap-2 font-semibold">
            <Tag size={16} className="text-primary" /> Apply coupon
          </div>
          {cart.coupon ? (
            <div className="flex items-center justify-between rounded-xl bg-green-500/10 p-3 text-sm">
              <span className="font-medium text-green-500">✓ {cart.coupon.code} applied · You saved ₹{discount}</span>
              <button onClick={() => cart.removeCoupon()} className="text-destructive">✕</button>
            </div>
          ) : (
            <>
              <div className="flex gap-2">
                <input value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} placeholder="Enter coupon code"
                  className="flex-1 rounded-xl bg-muted px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary" />
                <button onClick={() => applyCoupon(couponInput)} disabled={!couponInput} className="bg-gradient-brand rounded-xl px-4 text-sm font-semibold text-white disabled:opacity-50">Apply</button>
              </div>
              <button onClick={() => setShowCoupons(!showCoupons)} className="mt-2 flex w-full items-center justify-between text-xs text-primary">
                View all coupons → <ChevronRight size={12} />
              </button>
              {showCoupons && (
                <div className="mt-2 space-y-2">
                  {ALL_COUPONS.map((c) => (
                    <button key={c.code} onClick={() => applyCoupon(c.code)} className="flex w-full items-center justify-between rounded-xl border border-dashed border-primary/50 p-2 text-left text-xs">
                      <div>
                        <p className="font-bold text-primary">{c.code}</p>
                        <p className="text-muted-foreground">{c.description}</p>
                      </div>
                      <span className="text-primary">Apply</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Tip */}
        <div className="glass rounded-2xl p-4">
          <div className="mb-2 flex items-center gap-2 font-semibold">💝 Tip your delivery partner</div>
          <div className="grid grid-cols-3 gap-2">
            {[20, 30, 50].map((t) => (
              <button key={t} onClick={() => cart.setTip(cart.tip === t ? 0 : t)}
                className={"rounded-xl p-3 text-sm font-semibold transition " + (cart.tip === t ? "bg-gradient-brand text-white" : "bg-muted")}>
                ₹{t}
              </button>
            ))}
          </div>
        </div>

        {/* Address */}
        <div className="glass rounded-2xl p-4">
          <div className="mb-1 flex items-center gap-2 font-semibold">📍 Deliver to</div>
          <p className="text-sm text-muted-foreground line-clamp-2">{userLocation.address}</p>
          <Link to="/addresses" className="mt-2 inline-block text-xs font-semibold text-primary">Change →</Link>
        </div>

        {/* Bill */}
        <div className="glass rounded-2xl p-4">
          <h3 className="mb-3 font-bold">Bill details</h3>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between"><span>Item total</span><span>₹{subtotal}</span></div>
            <div className="flex justify-between"><span>Delivery fee</span><span>₹{deliveryFee}</span></div>
            <div className="flex justify-between"><span>Platform fee</span><span>₹{platformFee}</span></div>
            <div className="flex justify-between"><span>GST (5%)</span><span>₹{tax}</span></div>
            {discount > 0 && <div className="flex justify-between text-green-500"><span>Coupon discount</span><span>-₹{discount}</span></div>}
            {cart.tip > 0 && <div className="flex justify-between"><span>Tip</span><span>₹{cart.tip}</span></div>}
            <div className="mt-2 flex justify-between border-t border-border pt-2 text-base font-bold"><span>TO PAY</span><span className="text-primary">₹{total}</span></div>
          </div>
        </div>
      </div>

      {/* Sticky Proceed Button */}
      <div className="fixed inset-x-0 bottom-20 z-30 border-t border-border bg-background/95 p-3 backdrop-blur">
        <div className="mx-auto max-w-2xl">
          <button
            onClick={() => navigate({ to: "/checkout" })}
            className="bg-gradient-brand flex w-full items-center justify-center gap-2 rounded-xl py-3 text-base font-bold text-white shadow-lg"
          >
            <ShoppingBag size={18} /> Proceed to Checkout · ₹{total}
          </button>
        </div>
      </div>
    </PageShell>
  );
}
