import { useEffect } from "react";
import { useAppStore } from "@/stores";

const CACHE = "chefnova-weather";

const iconFor = (code: number) => {
  if (code === 0) return "sun";
  if (code <= 3) return "cloud-sun";
  if (code <= 48) return "cloud";
  if (code <= 67) return "rain";
  if (code <= 77) return "snow";
  if (code <= 82) return "rain";
  return "cloud";
};

const conditionFor = (code: number) => {
  if (code === 0) return "Clear";
  if (code <= 3) return "Partly Cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snowy";
  if (code <= 82) return "Showers";
  return "Cloudy";
};

export function useWeather() {
  const { userLocation } = useAppStore();
  useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;
    async function load() {
      try {
        const cacheKey = CACHE + ":" + userLocation.lat.toFixed(2) + "," + userLocation.lng.toFixed(2);
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const { t, d } = JSON.parse(cached);
          if (Date.now() - t < 30 * 60 * 1000) { useAppStore.setState({ weather: d }); return; }
        }
        const url = "https://api.open-meteo.com/v1/forecast?latitude=" + userLocation.lat + "&longitude=" + userLocation.lng + "&current=temperature_2m,weather_code";
        const r = await fetch(url);
        const j = await r.json();
        if (cancelled) return;
        const code = j.current?.weather_code ?? 0;
        const temp = Math.round(j.current?.temperature_2m ?? 28);
        const cityParts = userLocation.address.split(",");
        const cityName = cityParts[cityParts.length - 2]?.trim() || cityParts[0]?.trim() || "Your Area";
        const data = {
          city: cityName,
          temp,
          condition: conditionFor(code),
          icon: iconFor(code),
        };
        useAppStore.setState({ weather: data });
        localStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), d: data }));
      } catch {}
    }
    load();
    const i = setInterval(load, 30 * 60 * 1000);
    return () => { cancelled = true; clearInterval(i); };
  }, [userLocation.lat, userLocation.lng, userLocation.address]);
}
