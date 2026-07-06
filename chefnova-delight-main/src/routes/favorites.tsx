import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { restaurants, menuItems } from "@/lib/seed";
import { useAppStore } from "@/stores";
import { PageShell } from "@/components/Shell";
import { PageHeader, EmptyState, Section } from "@/components/PageHeader";
import { RestaurantCard } from "@/components/RestaurantCard";

export const Route = createFileRoute("/favorites")({
  head: () => ({ meta: [{ title: "Favorites — ChefNova" }] }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { favorites, favoriteRestaurants, toggleFavorite } = useAppStore();
  const items = menuItems.filter((m) => favorites.includes(m.id));
  const rests = restaurants.filter((r) => favoriteRestaurants.includes(r.id));
  const isEmpty = items.length === 0 && rests.length === 0;

  return (
    <PageShell>
      <PageHeader title="Favorites" subtitle={`${items.length + rests.length} saved`} />
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-5">
        {isEmpty ? (
          <EmptyState
            icon="💛"
            title="Nothing saved yet"
            body="Tap the heart on a dish or restaurant to save it for later."
            action={<Link to="/home" className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">Explore</Link>}
          />
        ) : (
          <>
            {rests.length > 0 && (
              <Section title="Saved Restaurants">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {rests.map((r) => <RestaurantCard key={r.id} r={r} />)}
                </div>
              </Section>
            )}
            {items.length > 0 && (
              <Section title="Saved Dishes">
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {items.map((m) => {
                    const r = restaurants.find((x) => x.id === m.restaurantId);
                    return (
                      <li key={m.id} className="group flex gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3">
                        <img src={m.image} alt={m.name} className="h-20 w-20 shrink-0 rounded-xl object-cover" loading="lazy" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{m.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{r?.name} • ⭐ {m.rating}</p>
                          <p className="mt-1 text-sm font-semibold">₹{m.discountedPrice ?? m.price}</p>
                        </div>
                        <button onClick={() => toggleFavorite(m.id)} aria-label="Remove" className="text-primary">
                          <Heart size={20} fill="currentColor" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </Section>
            )}
          </>
        )}
      </div>
    </PageShell>
  );
}
