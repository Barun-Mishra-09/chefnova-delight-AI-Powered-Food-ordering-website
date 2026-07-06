import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { MapPin, Search, Mic, Bell, ChevronDown, Bike, UtensilsCrossed } from "lucide-react";
import { restaurants, menuItems, heroBanners, categories } from "@/lib/seed";
import { useAppStore, useAuthStore } from "@/stores";
import { LocationModal } from "@/components/LocationModal";
import { RestaurantCard, RestaurantCardSkeleton } from "@/components/RestaurantCard";
import { PageShell } from "@/components/Shell";

export const Route = createFileRoute("/home")({
  head: () => ({ meta: [{ title: "Home — ChefNova" }, { name: "description", content: "Discover restaurants, order food, or book a table." }] }),
  component: Home,
});

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return { text: "Good Morning", emoji: "☀️" };
  if (h < 17) return { text: "Good Afternoon", emoji: "🌤️" };
  if (h < 21) return { text: "Good Evening", emoji: "🌙" };
  return { text: "Good Night", emoji: "🌜" };
}

function Home() {
  const user = useAuthStore((s) => s.user);
  const { mode, setMode, userLocation, weather, unreadCount } = useAppStore();
  const [locOpen, setLocOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [activeCat, setActiveCat] = useState<string | null>(null);

  useEffect(() => { const t = setTimeout(() => setLoading(false), 900); return () => clearTimeout(t); }, []);
  useEffect(() => { const t = setInterval(() => setBannerIdx((i) => (i + 1) % heroBanners.length), 5000); return () => clearInterval(t); }, []);

  const g = greeting();
  const filtered = activeCat ? restaurants.filter((r) => menuItems.some((m) => m.restaurantId === r.id && m.category === activeCat)) : restaurants;
  const featured = menuItems.find((m) => m.isBestseller && m.isChefsSpecial) || menuItems[0];
  const featuredRest = restaurants.find((r) => r.id === featured.restaurantId)!;

  return (
    <PageShell>
      {/* Top bar */}
      <header className="glass sticky top-0 z-30 px-4 pb-3 pt-4">
        <div className="flex items-center justify-between gap-3">
          <button className="flex min-w-0 items-center gap-2 text-left">
            <MapPin size={18} className="text-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Deliver to</p>
              <button onClick={() => setLocOpen(true)} className="flex items-center gap-1 truncate text-sm font-semibold hover:text-primary">{userLocation.address.split(",")[0]} <ChevronDown size={14} /></button>
            </div>
          </button>
          <Link to="/notifications" className="glass relative flex h-10 w-10 items-center justify-center rounded-full">
            <Bell size={18} />
            {unreadCount > 0 && <span className="bg-primary absolute right-1.5 top-1.5 h-2 w-2 rounded-full" />}
          </Link>
        </div>
        <Link to="/search" className="glass mt-3 flex items-center gap-2 rounded-xl px-3 py-2.5">
          <Search size={16} className="text-muted-foreground" />
          <span className="flex-1 text-sm text-muted-foreground">Search dishes, restaurants...</span>
          <Mic size={16} className="text-primary" />
        </Link>
      </header>

      <div className="mx-auto max-w-6xl space-y-7 px-4 py-5">
        {/* Mode switcher */}
        <div className="grid grid-cols-2 gap-3">
          {([["delivery", "Delivery", Bike], ["dine_in", "Dine-In", UtensilsCrossed]] as const).map(([m, label, Icon]) => (
            <button key={m} onClick={() => setMode(m as any)}
              className={`relative overflow-hidden rounded-2xl p-4 text-left transition ${mode === m ? "bg-gradient-brand text-white shadow-lg shadow-orange-500/30" : "glass text-foreground"}`}>
              <Icon size={22} />
              <p className="mt-2 font-bold">{label}</p>
              <p className="text-xs opacity-80">{m === "delivery" ? "To your doorstep" : "Book a table"}</p>
            </button>
          ))}
        </div>

        {/* Hero carousel */}
        <div className="relative h-44 overflow-hidden rounded-3xl">
          {heroBanners.map((b, i) => (
            <motion.div key={i} initial={false} animate={{ opacity: i === bannerIdx ? 1 : 0 }} transition={{ duration: 0.7 }}
              className="absolute inset-0">
              <img src={b.bg} alt="" className="h-full w-full object-cover" />
              <div className={`absolute inset-0 bg-gradient-to-r ${b.tint}`} />
              <div className="absolute inset-0 flex flex-col justify-center px-6 text-white">
                <h2 className="text-2xl font-extrabold drop-shadow">{b.title}</h2>
                <p className="mt-1 text-sm opacity-95 drop-shadow">{b.subtitle}</p>
              </div>
            </motion.div>
          ))}
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
            {heroBanners.map((_, i) => (
              <button key={i} onClick={() => setBannerIdx(i)}
                className={`h-1.5 rounded-full transition-all ${i === bannerIdx ? "w-6 bg-white" : "w-1.5 bg-white/50"}`} />
            ))}
          </div>
        </div>

        {/* Greeting + weather */}
        <div className="glass flex items-center justify-between gap-3 rounded-2xl p-4">
          <div>
            <h2 className="text-lg font-bold">{g.text}, {user?.name?.split(" ")[0] || "Foodie"}! {g.emoji}</h2>
            <p className="mt-1 text-xs text-muted-foreground">🤖 It's {weather.condition.toLowerCase()} — try a refreshing mango lassi →</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">{weather.temp}°{weather.icon}</p>
            <p className="text-[11px] text-muted-foreground">{weather.city}</p>
          </div>
        </div>

        {/* Categories */}
        <div>
          <h3 className="mb-3 text-base font-bold">What's on your mind?</h3>
          <div className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {categories.map((c) => (
              <button key={c.id} onClick={() => setActiveCat(activeCat === c.id ? null : c.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${activeCat === c.id ? "bg-gradient-brand text-white" : "glass"}`}>
                <span className="mr-1.5">{c.emoji}</span>{c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Today's popular */}
        <Link to={"/restaurant/$id" as any} params={{ id: featuredRest.id } as any} className="relative block h-48 overflow-hidden rounded-3xl">
          <img src={featured.image} alt={featured.name} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center gap-1 px-6 text-white">
            <span className="bg-gradient-brand w-fit rounded-full px-2.5 py-1 text-[10px] font-bold uppercase">🔥 Today's Popular</span>
            <h3 className="mt-1 text-2xl font-extrabold drop-shadow">{featured.name}</h3>
            <p className="text-sm opacity-90">{featuredRest.name} • ⭐ {featured.rating}</p>
            <p className="mt-1 text-base font-bold">₹{featured.discountedPrice ?? featured.price}</p>
            <button className="bg-gradient-brand mt-2 w-fit rounded-full px-4 py-1.5 text-xs font-bold">Order Now →</button>
          </div>
        </Link>

        {/* Rows */}
        {[
          { title: "🔥 Trending Now", list: filtered },
          { title: "⚡ Under 30 Min", list: filtered.filter((r) => r.deliveryMins <= 30) },
          { title: "⭐ Top Rated", list: [...filtered].sort((a, b) => b.rating - a.rating).slice(0, 4) },
        ].map((row) => (
          <section key={row.title}>
            <div className="mb-3 flex items-baseline justify-between">
              <h3 className="text-base font-bold">{row.title}</h3>
              <Link to="/search" className="text-primary text-xs font-semibold">See all →</Link>
            </div>
            <div className="scrollbar-hide -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
              {loading
                ? Array.from({ length: 3 }).map((_, i) => <RestaurantCardSkeleton key={i} compact />)
                : row.list.map((r) => <RestaurantCard key={r.id} r={r} compact />)}
            </div>
          </section>
        ))}

        {/* All restaurants */}
        <section>
          <h3 className="mb-3 text-base font-bold">All Restaurants Near You</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? Array.from({ length: 6 }).map((_, i) => <RestaurantCardSkeleton key={i} />) : filtered.map((r) => <RestaurantCard key={r.id} r={r} />)}
          </div>
        </section>
      </div>
      <LocationModal open={locOpen} onClose={() => setLocOpen(false)} />

    </PageShell>
  );
}

