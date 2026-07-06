import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Heart, Star, Clock, MapPin } from "lucide-react";
import type { Restaurant } from "@/lib/seed";
import { useAppStore } from "@/stores";

export function RestaurantCard({ r, compact }: { r: Restaurant; compact?: boolean }) {
  const fav = useAppStore((s) => s.favoriteRestaurants.includes(r.id));
  const toggle = useAppStore((s) => s.toggleFavoriteRestaurant);

  return (
    <motion.div whileHover={{ y: -4, scale: 1.015 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className={compact ? "w-64 shrink-0" : ""}>
      <Link to={"/restaurant/$id" as any} params={{ id: r.id } as any} className="block">
        <div className="glass overflow-hidden rounded-2xl shadow-lg">
          <div className="relative h-36 overflow-hidden">
            <img src={r.cover} alt={r.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            {r.offer && (
              <span className="bg-gradient-brand absolute left-2 top-2 rounded-md px-2 py-1 text-[10px] font-bold uppercase text-white shadow">
                {r.offer}
              </span>
            )}
            <span className="glass-strong absolute right-12 top-2 flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold text-white">
              <Clock size={10} /> {r.deliveryMins} min
            </span>
            <motion.button
              whileTap={{ scale: 0.7 }} animate={fav ? { scale: [1, 1.4, 1] } : {}}
              onClick={(e) => { e.preventDefault(); toggle(r.id); }}
              className="glass-strong absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full"
              aria-label="Favorite"
            >
              <Heart size={14} className={fav ? "fill-red-500 text-red-500" : "text-white"} />
            </motion.button>
            {r.promoted && <span className="absolute bottom-2 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white/80">PROMOTED</span>}
            {r.pureVeg && <span className="absolute bottom-2 right-2 rounded border border-green-500 bg-black/60 px-1.5 py-0.5 text-[9px] font-bold text-green-400">PURE VEG</span>}
          </div>
          <div className="space-y-1.5 p-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="line-clamp-1 text-[15px] font-bold text-foreground">{r.name}</h3>
              <span className="flex shrink-0 items-center gap-1 rounded-md bg-green-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
                <Star size={10} className="fill-white" /> {r.rating}
              </span>
            </div>
            <p className="line-clamp-1 text-xs text-muted-foreground">{r.cuisines.join(" • ")}</p>
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-0.5"><MapPin size={10} /> {r.distanceKm} km</span>
              <span>•</span>
              <span>₹{r.costForTwo} for two</span>
            </div>
            <p className="text-[11px] font-medium">
              {r.deliveryFee === 0 ? <span className="text-green-500">FREE Delivery</span> : <span className="text-muted-foreground">₹{r.deliveryFee} delivery</span>}
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function RestaurantCardSkeleton({ compact }: { compact?: boolean }) {
  return (
    <div className={`glass overflow-hidden rounded-2xl ${compact ? "w-64 shrink-0" : ""}`}>
      <div className="shimmer h-36 w-full" />
      <div className="space-y-2 p-3">
        <div className="shimmer h-4 w-2/3 rounded" />
        <div className="shimmer h-3 w-1/2 rounded" />
        <div className="shimmer h-3 w-1/3 rounded" />
      </div>
    </div>
  );
}
