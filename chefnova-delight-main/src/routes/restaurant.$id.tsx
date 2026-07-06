import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Clock, Heart, MapPin, Search, Share2, Star, X } from "lucide-react";
import toast from "react-hot-toast";
import { restaurants, menuItems, type MenuItem } from "@/lib/seed";
import { useAppStore, useCartStore } from "@/stores";
import { calculateDistance, estimateDeliveryMins } from "@/lib/distance";
import { BackButton } from "@/components/BackButton";
import { PageShell } from "@/components/Shell";

export const Route = createFileRoute("/restaurant/$id")({ component: RestaurantDetail });

function RestaurantDetail() {
  const { id } = Route.useParams();
  const r = restaurants.find((x) => x.id === id) ?? restaurants[0];
  const items = useMemo(() => menuItems.filter((m) => m.restaurantId === r.id), [r.id]);
  const cats = useMemo(() => Array.from(new Set(items.map((i) => i.category))), [items]);
  const { userLocation, favoriteRestaurants, toggleFavoriteRestaurant } = useAppStore();
  const cart = useCartStore();
  const navigate = useNavigate();

  const [q, setQ] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [tab, setTab] = useState<"menu" | "reviews" | "photos" | "about">("menu");
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);

  const distance = calculateDistance(userLocation.lat, userLocation.lng, r.lat, r.lng);
  const eta = estimateDeliveryMins(r.deliveryMins, distance);
  const fav = favoriteRestaurants.includes(r.id);
  const hour = new Date().getHours();
  const isOpen = hour >= 10 && hour < 23;

  const filtered = items
    .filter((i) => (!vegOnly || i.isVeg))
    .filter((i) => !q || i.name.toLowerCase().includes(q.toLowerCase()) || i.description.toLowerCase().includes(q.toLowerCase()));

  const cartLines = cart.items.filter((c) => c.item.restaurantId === r.id);
  const inCartQty = (id: string) => cartLines.filter((c) => c.item.id === id).reduce((a, c) => a + c.quantity, 0);

  return (
    <PageShell>

      <div className="relative h-72">
        <img src={r.cover} alt={r.name} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-background" />
        <div className="absolute left-4 top-4"><BackButton /></div>
        <div className="absolute right-4 top-4 flex gap-2">
          <button onClick={() => toggleFavoriteRestaurant(r.id)} className="glass grid h-11 w-11 place-items-center rounded-full">
            <Heart size={18} className={fav ? "fill-red-500 text-red-500" : ""} />
          </button>
          <button onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success("Link copied"); }} className="glass grid h-11 w-11 place-items-center rounded-full">
            <Share2 size={18} />
          </button>
        </div>
      </div>

      <div className="mx-auto -mt-16 max-w-3xl px-4">
        <div className="glass-strong rounded-3xl p-5 shadow-xl">
          <h1 className="text-2xl font-extrabold">{r.name}</h1>
          <p className="text-sm text-muted-foreground">{r.cuisines.join(" • ")}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="flex items-center gap-1 rounded-md bg-green-600 px-2 py-0.5 font-bold text-white"><Star size={11} className="fill-white" /> {r.rating}</span>
            <span className="text-muted-foreground">{r.reviews} reviews</span>
            <span className="flex items-center gap-1"><MapPin size={11} /> {distance.toFixed(1)} km</span>
            <span className="flex items-center gap-1"><Clock size={11} /> {eta} min</span>
            <span>₹{r.costForTwo} for two</span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${isOpen ? "bg-green-600 text-white" : "bg-red-600 text-white"}`}>
              {isOpen ? "🟢 Open Now · Closes 11:00 PM" : "🔴 Closed · Opens 10:00 AM"}
            </span>
            {r.offer && <span className="bg-gradient-brand rounded-full px-2 py-0.5 text-[10px] font-bold text-white">{r.offer}</span>}
          </div>
          <p className="mt-2 text-[10px] text-muted-foreground">FSSAI: {r.fssai}</p>
        </div>

        <div className="sticky top-0 z-20 mt-4 -mx-4 flex gap-1 bg-background/80 px-4 py-2 backdrop-blur">
          {(["menu", "reviews", "photos", "about"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 rounded-xl py-2 text-xs font-semibold capitalize transition ${tab === t ? "bg-gradient-brand text-white" : "glass"}`}>
              {t}
            </button>
          ))}
        </div>

        {tab === "menu" && (
          <>
            <div className="mt-3 flex items-center gap-3">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search in menu…"
                  className="w-full rounded-xl bg-muted py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <label className="glass flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs">
                <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} className="accent-green-500" />
                Veg only
              </label>
            </div>

            {cats.map((cat) => {
              const list = filtered.filter((i) => i.category === cat);
              if (!list.length) return null;
              return (
                <section key={cat} className="mt-6">
                  <h2 className="mb-3 text-lg font-bold">{cat} <span className="text-xs font-normal text-muted-foreground">({list.length})</span></h2>
                  <div className="space-y-3">
                    {list.map((it) => {
                      const qty = inCartQty(it.id);
                      const hasCustom = !!it.customizations?.length;
                      const final = it.discountedPrice ?? it.price;
                      const onAdd = () => {
                        if (hasCustom) { setActiveItem(it); return; }
                        if (cart.restaurant && cart.restaurant.id !== r.id) {
                          if (!confirm("Your cart has items from another restaurant. Replace?")) return;
                          cart.clearCart();
                        }
                        cart.addItem(it, r);
                        toast.success(`${it.name} added`);
                      };
                      return (
                        <motion.div key={it.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                          className="glass flex gap-3 rounded-2xl p-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className={`grid h-4 w-4 place-items-center border ${it.isVeg ? "border-green-500" : "border-red-500"}`}>
                                <span className={`h-2 w-2 rounded-full ${it.isVeg ? "bg-green-500" : "bg-red-500"}`} />
                              </span>
                              {it.isBestseller && <span className="rounded bg-orange-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">🏆 Bestseller</span>}
                              {it.isChefsSpecial && <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[9px] font-bold uppercase text-black">👨‍🍳 Chef's</span>}
                            </div>
                            <h3 className="mt-1 line-clamp-1 font-bold">{it.name}</h3>
                            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{it.description}</p>
                            <div className="mt-1.5 flex items-baseline gap-1.5">
                              <span className="font-bold">₹{final}</span>
                              {it.discountedPrice && <span className="text-xs text-muted-foreground line-through">₹{it.price}</span>}
                            </div>
                            <p className="mt-1 text-[10px] text-muted-foreground">⭐ {it.rating} · 🔥 {it.calories} cal · ⏱ {it.prepTime} min{hasCustom && " · customisable"}</p>
                          </div>
                          <div className="relative w-28 shrink-0">
                            <img src={it.image} loading="lazy" alt={it.name} className="h-28 w-28 rounded-xl object-cover" />
                            {qty === 0 ? (
                              <button onClick={onAdd} className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-white px-4 py-1 text-xs font-bold text-primary shadow-lg">ADD +</button>
                            ) : (
                              <div className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-2 py-1 text-primary shadow-lg">
                                <button onClick={() => { const line = cartLines.find((c) => c.item.id === it.id); if (line) cart.updateQuantity(line.lineId, line.quantity - 1); }} className="px-1 font-bold">−</button>
                                <span className="text-xs font-bold">{qty}</span>
                                <button onClick={onAdd} className="px-1 font-bold">+</button>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </>
        )}

        {tab === "reviews" && <ReviewsTab rating={r.rating} reviews={r.reviews} />}
        {tab === "photos" && (
          <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-3">
            {items.slice(0, 9).map((i) => <img key={i.id} src={i.image} alt="" className="aspect-square rounded-xl object-cover" />)}
          </div>
        )}
        {tab === "about" && (
          <div className="glass mt-4 space-y-2 rounded-2xl p-4 text-sm">
            <p><strong>Address:</strong> {r.address}</p>
            <p><strong>Cuisines:</strong> {r.cuisines.join(", ")}</p>
            <p><strong>Hours:</strong> 10:00 AM – 11:00 PM, all days</p>
            <p><strong>FSSAI:</strong> {r.fssai}</p>
            <p><strong>Cost for two:</strong> ₹{r.costForTwo}</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {activeItem && <CustomizationSheet item={activeItem} restaurant={r} onClose={() => setActiveItem(null)} />}
      </AnimatePresence>

      {cartLines.length > 0 && (
        <motion.div initial={{ y: 80 }} animate={{ y: 0 }}
          className="fixed inset-x-0 bottom-20 z-30 mx-auto max-w-md px-4 md:bottom-6">
          <button onClick={() => navigate({ to: "/cart" })}
            className="bg-gradient-brand flex w-full items-center justify-between rounded-2xl px-5 py-3 font-bold text-white shadow-2xl">
            <span>{cartLines.reduce((a, c) => a + c.quantity, 0)} items · ₹{cart.getSubtotal()}</span>
            <span>View Cart →</span>
          </button>
        </motion.div>
      )}
        {/* Floating View Cart Bar */}
        <FloatingCartBar />

    </PageShell>
  );
}

function CustomizationSheet({ item, restaurant, onClose }: { item: MenuItem; restaurant: any; onClose: () => void }) {
  const groups = item.customizations ?? [];
  const [single, setSingle] = useState<Record<string, string>>(() =>
    Object.fromEntries(groups.filter((g) => g.type === "single").map((g) => [g.name, g.options[0].label])),
  );
  const [multi, setMulti] = useState<Record<string, string[]>>({});
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const cart = useCartStore();

  const extra = groups.reduce((s, g) => {
    if (g.type === "single") return s + (g.options.find((o) => o.label === single[g.name])?.price ?? 0);
    const picks = multi[g.name] ?? [];
    return s + picks.reduce((a, p) => a + (g.options.find((o) => o.label === p)?.price ?? 0), 0);
  }, 0);
  const base = (item.discountedPrice ?? item.price) + extra;
  const total = base * qty;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose} className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm">
      <motion.div initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 60 }} onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-border bg-card p-4">
        <button onClick={onClose} className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-muted"><X size={14} /></button>
        <img src={item.image} alt="" className="h-32 w-full rounded-2xl object-cover" />
        <h3 className="mt-3 text-lg font-bold">{item.name}</h3>
        <p className="text-xs text-muted-foreground">{item.description}</p>
        {groups.map((g) => (
          <div key={g.name} className="mt-4">
            <p className="text-sm font-semibold">{g.name} <span className="text-[10px] text-muted-foreground">({g.type === "single" ? "Pick one" : "Pick any"})</span></p>
            <div className="mt-2 space-y-1">
              {g.options.map((o) => {
                const checked = g.type === "single" ? single[g.name] === o.label : multi[g.name]?.includes(o.label);
                return (
                  <label key={o.label} className="flex cursor-pointer items-center justify-between rounded-xl bg-muted p-2.5 text-sm">
                    <span className="flex items-center gap-2">
                      <input type={g.type === "single" ? "radio" : "checkbox"} checked={!!checked} name={g.name}
                        onChange={() => g.type === "single" ? setSingle({ ...single, [g.name]: o.label }) : setMulti({ ...multi, [g.name]: checked ? (multi[g.name] ?? []).filter((x) => x !== o.label) : [...(multi[g.name] ?? []), o.label] })}
                        className="accent-primary" />
                      {o.label}
                    </span>
                    <span className="text-xs text-muted-foreground">{o.price ? `+₹${o.price}` : "Free"}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
        <div className="mt-4">
          <p className="mb-1 text-xs font-semibold">Special instructions</p>
          <textarea value={note} onChange={(e) => setNote(e.target.value.slice(0, 200))} maxLength={200}
            placeholder="e.g., less spicy, no onions…" className="w-full rounded-xl bg-muted p-2 text-sm outline-none" rows={2} />
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className="font-semibold">Quantity</span>
          <div className="flex items-center gap-3">
            <button onClick={() => setQty(Math.max(1, qty - 1))} className="grid h-8 w-8 place-items-center rounded-full bg-muted font-bold">−</button>
            <span className="w-6 text-center font-bold">{qty}</span>
            <button onClick={() => setQty(qty + 1)} className="grid h-8 w-8 place-items-center rounded-full bg-muted font-bold">+</button>
          </div>
        </div>
        <button onClick={() => {
            const customText = [
              ...Object.entries(single).map(([k, v]) => `${k}: ${v}`),
              ...Object.entries(multi).filter(([, v]) => v.length).map(([k, v]) => `${k}: ${v.join(", ")}`),
              note && `Note: ${note}`,
            ].filter(Boolean).join(" · ");
            if (cart.restaurant && cart.restaurant.id !== restaurant.id) {
              if (!confirm("Cart has items from another restaurant. Replace?")) return;
              cart.clearCart();
            }
            for (let i = 0; i < qty; i++) cart.addItem(item, restaurant, customText, extra);
            toast.success(`${item.name} added`);
            onClose();
          }}
          className="bg-gradient-brand mt-4 w-full rounded-xl py-3 font-bold text-white">
          Add to Cart · ₹{total}
        </button>
      </motion.div>
    </motion.div>
  );
}

function ReviewsTab({ rating, reviews }: { rating: number; reviews: number }) {
  const breakdown = [78, 15, 5, 1, 1];
  const sample = [
    { name: "Rohit S.", time: "2 days ago", stars: 5, text: "Absolutely loved the biryani — fragrant and tender. Will order again!" },
    { name: "Priya K.", time: "1 week ago", stars: 4, text: "Tasty food and quick delivery. Packaging could be better." },
    { name: "Aman V.", time: "2 weeks ago", stars: 5, text: "Best in town. The chef's special is a must-try." },
  ];
  return (
    <div className="mt-4 space-y-4">
      <div className="glass rounded-2xl p-4">
        <div className="flex items-center gap-4">
          <div className="text-5xl font-extrabold">{rating}</div>
          <div>
            <div className="text-yellow-500">★★★★★</div>
            <p className="text-xs text-muted-foreground">Based on {reviews} reviews</p>
          </div>
        </div>
        <div className="mt-3 space-y-1">
          {breakdown.map((p, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              <span className="w-6">{5 - i}★</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-yellow-500" style={{ width: `${p}%` }} />
              </div>
              <span className="w-8 text-right text-muted-foreground">{p}%</span>
            </div>
          ))}
        </div>
      </div>
      {sample.map((s, i) => (
        <div key={i} className="glass rounded-2xl p-4 text-sm">
          <div className="mb-1 flex items-center gap-2">
            <div className="bg-gradient-brand grid h-8 w-8 place-items-center rounded-full text-xs font-bold text-white">{s.name[0]}</div>
            <div>
              <p className="font-semibold">{s.name} <span className="ml-1 text-[10px] text-green-500">✅ Verified</span></p>
              <p className="text-[10px] text-muted-foreground">{s.time}</p>
            </div>
            <span className="ml-auto rounded bg-green-600 px-1.5 py-0.5 text-[10px] font-bold text-white">{s.stars}★</span>
          </div>
          <p className="text-muted-foreground">{s.text}</p>
        </div>
      ))}
    </div>
  );
}

function FloatingCartBar() {
  const items = useCartStore((s) => s.items);
  const total = useCartStore((s) => s.getSubtotal());
  const count = items.reduce((a, c) => a + c.quantity, 0);
  if (count === 0) return null;
  return (
    <div id="floating-view-cart" className="fixed inset-x-0 bottom-20 z-30 px-4">
      <div className="mx-auto max-w-2xl">
        <a
          href="/cart"
          className="bg-gradient-brand flex items-center justify-between rounded-2xl px-5 py-3 shadow-2xl shadow-orange-500/40"
        >
          <div className="flex items-center gap-3 text-white">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-white/20 text-sm font-bold">
              {count}
            </div>
            <div>
              <div className="text-sm font-bold">{count} {count > 1 ? "items" : "item"} added</div>
              <div className="text-xs opacity-90">{"Rs " + total} � plus taxes</div>
            </div>
          </div>
          <div className="flex items-center gap-1 text-sm font-bold text-white">
            View Cart
          </div>
        </a>
      </div>
    </div>
  );
}