import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { Download, MapPin, Phone, RotateCcw, Star } from "lucide-react";
import { useOrderStore, useCartStore } from "@/stores";
import { PageShell } from "@/components/Shell";
import { PageHeader, EmptyState } from "@/components/PageHeader";
import toast from "react-hot-toast";

export const Route = createFileRoute("/orders/$id")({
  head: () => ({ meta: [{ title: "Order details — ChefNova" }] }),
  component: OrderDetail,
});

function OrderDetail() {
  const { id } = useParams({ from: "/orders/$id" });
  const order = useOrderStore((s) => s.history.find((o) => o.id === id) ?? (s.current?.id === id ? s.current : null));
  const addItem = useCartStore((s) => s.addItem);

  if (!order) {
    return (
      <PageShell>
        <PageHeader title="Order" />
        <EmptyState icon="🔎" title="Order not found" body="This order may have been removed or the link is invalid." />
      </PageShell>
    );
  }

  const reorder = () => {
    order.items.forEach((i) => addItem(i.item, order.restaurant, i.customizationText));
    toast.success("Items added to cart");
  };

  const rows: [string, string][] = [
    ["Subtotal", `₹${order.subtotal}`],
    ["Delivery fee", order.deliveryFee ? `₹${order.deliveryFee}` : "Free"],
    ["Platform fee", `₹${order.platformFee}`],
    ["Taxes (GST)", `₹${order.tax}`],
    ...(order.discount ? [["Discount", `- ₹${order.discount}`] as [string, string]] : []),
    ...(order.tip ? [["Tip", `₹${order.tip}`] as [string, string]] : []),
  ];

  return (
    <PageShell>
      <PageHeader title={`Order #${order.id}`} subtitle={new Date(order.createdAt).toLocaleString()} />
      <div className="mx-auto max-w-2xl space-y-5 px-4 py-4">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
          <img src={order.restaurant.logo} alt="" className="h-12 w-12 rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{order.restaurant.name}</p>
            <p className="truncate text-xs text-muted-foreground">{order.restaurant.address}</p>
          </div>
          <button className="rounded-full border border-border p-2 hover:bg-accent" aria-label="Call restaurant">
            <Phone size={16} />
          </button>
        </div>

        {order.status !== "delivered" && order.status !== "cancelled" && (
          <Link
            to="/tracking/$orderId"
            params={{ orderId: order.id }}
            className="flex items-center justify-between rounded-2xl border border-primary/30 bg-primary/10 p-4 text-sm font-semibold hover:bg-primary/15"
          >
            <span className="flex items-center gap-2"><MapPin size={16} /> Track this order live</span>
            <span>→</span>
          </Link>
        )}

        <section className="overflow-hidden rounded-2xl border border-border bg-card">
          <h3 className="border-b border-border px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Items</h3>
          <ul className="divide-y divide-border">
            {order.items.map((i) => (
              <li key={i.lineId} className="flex gap-3 p-4">
                <img src={i.item.image} alt="" className="h-14 w-14 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{i.item.name}</p>
                  {i.customizationText && <p className="truncate text-xs text-muted-foreground">{i.customizationText}</p>}
                  <p className="text-xs text-muted-foreground">Qty {i.quantity}</p>
                </div>
                <span className="text-sm font-semibold">₹{i.item.price * i.quantity}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-1.5 border-t border-border p-4 text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <span className="text-muted-foreground">{k}</span>
                <span>{v}</span>
              </div>
            ))}
            <div className="mt-2 flex justify-between border-t border-border pt-2 text-base font-semibold">
              <span>Total paid</span><span>₹{order.total}</span>
            </div>
            <p className="text-xs text-muted-foreground">Paid via {order.paymentMethod}</p>
          </div>
        </section>

        <div className="grid grid-cols-3 gap-2">
          <button onClick={reorder} className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-sm font-medium hover:bg-accent">
            <RotateCcw size={14} /> Reorder
          </button>
          <button onClick={() => toast.success("Invoice downloaded")} className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-sm font-medium hover:bg-accent">
            <Download size={14} /> Invoice
          </button>
          <button onClick={() => toast.success("Thanks for your rating!")} className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-sm font-medium hover:bg-accent">
            <Star size={14} /> Rate
          </button>
        </div>
      </div>
    </PageShell>
  );
}
