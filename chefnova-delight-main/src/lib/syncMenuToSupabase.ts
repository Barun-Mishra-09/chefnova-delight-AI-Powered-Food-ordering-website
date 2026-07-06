import { supabase } from "@/lib/supabase/client";
import { menuItems as ALL_MENU, restaurants as ALL_RESTAURANTS } from "@/lib/seed";

const SYNC_VERSION = "v4";
const SYNC_KEY = "chefnova-menu-sync-version";

let syncPromise: Promise<void> | null = null;

export function syncMenuToSupabase() {
  if (typeof window === "undefined") return Promise.resolve();
  if (syncPromise) return syncPromise;

  syncPromise = (async () => {
    try {
      const currentVersion = localStorage.getItem(SYNC_KEY);
      if (currentVersion === SYNC_VERSION) {
        console.log("[Menu Sync] Already synced (v4)");
        return;
      }

      console.log("[Menu Sync] Starting fresh sync v4...");

      const rows = ALL_MENU.map((m: any) => {
        const rest = ALL_RESTAURANTS.find((r: any) => r.id === m.restaurantId);
        const cuisinesArr = Array.isArray(rest?.cuisines) ? rest.cuisines : [];
        const tagsArr = [m.category, rest?.name].filter(Boolean);
        return {
          id: String(m.id),
          restaurant_id: String(m.restaurantId),
          restaurant_name: String(rest?.name || "Unknown"),
          name: String(m.name),
          description: String(m.description || ""),
          category: String(m.category || "Other"),
          price: Number(m.discountedPrice || m.price || 0),
          original_price: Number(m.price || 0),
          is_veg: m.isVeg !== false,
          is_bestseller: !!m.isBestseller,
          rating: Number(m.rating || 4.0),
          prep_time: Number(m.prepTime || 20),
          image_url: String(m.image || ""),
          cuisines: cuisinesArr,
          tags: tagsArr,
        };
      });

      let success = 0;
      let failed = 0;
      for (const row of rows) {
        const { error } = await supabase.from("menu_items_live").upsert(row, { onConflict: "id" });
        if (error) {
          failed++;
        } else {
          success++;
        }
      }

      if (success > 0) {
        localStorage.setItem(SYNC_KEY, SYNC_VERSION);
      }
      console.log("[Menu Sync] Done! Success:", success, "Failed:", failed);
    } catch (e) {
      console.warn("[Menu Sync] Fatal:", e);
    }
  })();
  return syncPromise;
}

export async function logBehavior(eventType: string, eventData: any) {
  if (typeof window === "undefined") return;
  try {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session?.user) return;
    await supabase.from("user_behavior").insert({
      user_id: session.session.user.id,
      event_type: eventType,
      event_data: eventData,
    });
  } catch {}
}
