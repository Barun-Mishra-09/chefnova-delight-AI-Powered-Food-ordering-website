import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search as SearchIcon, Mic, X, TrendingUp } from "lucide-react";
import { restaurants, menuItems, categories } from "@/lib/seed";
import { useVoiceSearch } from "@/hooks/useVoiceSearch";
import { PageShell } from "@/components/Shell";
import { PageHeader } from "@/components/PageHeader";
import { RestaurantCard } from "@/components/RestaurantCard";

export const Route = createFileRoute("/search")({
  head: () => ({ meta: [{ title: "Search — ChefNova" }] }),
  component: SearchPage,
});

const TRENDING = ["Biryani", "Pizza", "Butter Chicken", "Dosa", "Cold Coffee", "Paneer"];

function SearchPage() {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<"all" | "restaurants" | "dishes">("all");
  const voice = useVoiceSearch((t: string) => setQ(t));

  const query = q.trim().toLowerCase();
  const rHits = useMemo(
    () => (query ? restaurants.filter((r) => r.name.toLowerCase().includes(query) || r.cuisines.some((c) => c.toLowerCase().includes(query))) : []),
    [query]
  );
  const mHits = useMemo(
    () => (query ? menuItems.filter((m) => m.name.toLowerCase().includes(query) || m.category.toLowerCase().includes(query)) : []),
    [query]
  );

  return (
    <PageShell>
      <PageHeader title="Search" />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-4">
        <div className="relative">
          <SearchIcon size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search dishes or restaurants"
            className="w-full rounded-2xl border border-border bg-card py-3.5 pl-12 pr-24 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
          />
          <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
            {q && (
              <button onClick={() => setQ("")} className="rounded-full p-2 hover:bg-accent" aria-label="Clear"><X size={16} /></button>
            )}
            <button
              onClick={() => (voice.listening ? voice.stop() : voice.start())}
              className={`rounded-full p-2 ${voice.listening ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}
              aria-label="Voice search"
            >
              <Mic size={16} />
            </button>
          </div>
        </div>

        {!query ? (
          <div className="space-y-6">
            <section>
              <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <TrendingUp size={14} /> Trending
              </h3>
              <div className="flex flex-wrap gap-2">
                {TRENDING.map((t) => (
                  <button key={t} onClick={() => setQ(t)} className="rounded-full border border-border bg-card px-3 py-1.5 text-sm hover:border-primary/40">
                    {t}
                  </button>
                ))}
              </div>
            </section>
            <section>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Browse categories</h3>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {categories.map((c) => (
                  <button key={c.id} onClick={() => setQ(c.label)} className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 hover:border-primary/40">
                    <span className="text-2xl">{c.emoji}</span>
                    <span className="text-xs font-medium">{c.label}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <>
            <div className="flex gap-1 rounded-full border border-border bg-card p-1 text-sm">
              {(["all", "restaurants", "dishes"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 rounded-full px-3 py-1.5 capitalize transition ${tab === t ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}
                >
                  {t} {t === "restaurants" ? `(${rHits.length})` : t === "dishes" ? `(${mHits.length})` : `(${rHits.length + mHits.length})`}
                </button>
              ))}
            </div>

            {(tab === "all" || tab === "restaurants") && rHits.length > 0 && (
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Restaurants</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {rHits.map((r) => <RestaurantCard key={r.id} r={r} />)}
                </div>
              </div>
            )}

            {(tab === "all" || tab === "dishes") && mHits.length > 0 && (
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Dishes</h3>
                <ul className="space-y-2">
                  {mHits.slice(0, 30).map((m) => {
                    const r = restaurants.find((x) => x.id === m.restaurantId);
                    return (
                      <li key={m.id}>
                        <Link
                          to="/restaurant/$id"
                          params={{ id: m.restaurantId }}
                          className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 hover:border-primary/40"
                        >
                          <img src={m.image} alt="" className="h-14 w-14 rounded-xl object-cover" loading="lazy" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">{m.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{r?.name} • ⭐ {m.rating}</p>
                          </div>
                          <span className="text-sm font-semibold">₹{m.discountedPrice ?? m.price}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {rHits.length === 0 && mHits.length === 0 && (
              <div className="rounded-2xl border border-border bg-card p-10 text-center">
                <p className="text-3xl">🔍</p>
                <p className="mt-2 text-sm font-medium">No results for "{q}"</p>
                <p className="mt-1 text-xs text-muted-foreground">Try a different keyword or category.</p>
              </div>
            )}
          </>
        )}
      </div>
    </PageShell>
  );
}
