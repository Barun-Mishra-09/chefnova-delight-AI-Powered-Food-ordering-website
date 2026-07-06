const CACHE_PREFIX = "chefnova-geo:";
const CACHE_MS = 24 * 60 * 60 * 1000;

type GeoResult = { address: string; city: string; state: string; pincode: string; lat: number; lng: number };

function cacheGet<T>(k: string): T | null {
  try {
    const v = localStorage.getItem(CACHE_PREFIX + k);
    if (!v) return null;
    const { t, d } = JSON.parse(v);
    if (Date.now() - t > CACHE_MS) return null;
    return d as T;
  } catch { return null; }
}
function cacheSet(k: string, d: unknown) {
  try { localStorage.setItem(CACHE_PREFIX + k, JSON.stringify({ t: Date.now(), d })); } catch {}
}

export async function getAddressFromCoords(lat: number, lng: number): Promise<GeoResult> {
  const k = "rev:" + lat.toFixed(4) + "," + lng.toFixed(4);
  const cached = cacheGet<GeoResult>(k);
  if (cached) return cached;

  const url = "https://nominatim.openstreetmap.org/reverse?lat=" + lat + "&lon=" + lng + "&format=json&addressdetails=1&zoom=18&extratags=1&namedetails=1";
  try {
    const r = await fetch(url, { headers: { "Accept-Language": "en" } });
    const j = await r.json();
    const a = j.address || {};
    const name = j.name || "";

    // Build most-specific-first address
    const parts = [
      name || a.building || a.amenity || a.shop || a.office || a.tourism || a.leisure,
      a.house_number,
      a.road || a.pedestrian || a.footway,
      a.neighbourhood || a.suburb || a.hamlet || a.quarter,
      a.village || a.town || a.city_district || a.city || a.municipality,
      a.state_district,
      a.state,
    ].filter(Boolean);

    // Remove duplicates while preserving order
    const seen = new Set<string>();
    const unique = parts.filter((p: string) => {
      const lower = p.toLowerCase();
      if (seen.has(lower)) return false;
      seen.add(lower);
      return true;
    });

    const address = unique.slice(0, 5).join(", ") || j.display_name || (lat.toFixed(4) + ", " + lng.toFixed(4));

    const result: GeoResult = {
      address,
      city: a.city || a.town || a.village || a.hamlet || "",
      state: a.state || "",
      pincode: a.postcode || "",
      lat, lng,
    };
    cacheSet(k, result);
    return result;
  } catch {
    return { address: lat.toFixed(4) + ", " + lng.toFixed(4), city: "", state: "", pincode: "", lat, lng };
  }
}

export async function searchLocations(query: string): Promise<Array<{ formatted: string; lat: number; lng: number }>> {
  if (!query || query.length < 3) return [];
  const url = "https://nominatim.openstreetmap.org/search?q=" + encodeURIComponent(query) + "&format=json&limit=8&countrycodes=in&addressdetails=1";
  try {
    const r = await fetch(url, { headers: { "Accept-Language": "en" } });
    const j = await r.json();
    return (j || []).map((x: any) => {
      const a = x.address || {};
      const parts = [
        x.name && x.name !== a.city && x.name !== a.state ? x.name : null,
        a.road || a.pedestrian,
        a.neighbourhood || a.suburb,
        a.city || a.town || a.village,
        a.state,
      ].filter(Boolean);
      const seen = new Set<string>();
      const unique = parts.filter((p: string) => {
        const lower = p.toLowerCase();
        if (seen.has(lower)) return false;
        seen.add(lower);
        return true;
      });
      return {
        formatted: unique.slice(0, 4).join(", ") || x.display_name,
        lat: parseFloat(x.lat),
        lng: parseFloat(x.lon),
      };
    });
  } catch { return []; }
}
