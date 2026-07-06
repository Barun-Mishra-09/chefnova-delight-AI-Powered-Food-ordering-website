import { useEffect, useState, useCallback } from "react";
import { useAppStore } from "@/stores";
import { getAddressFromCoords } from "@/lib/opencage";

export type GeoStatus = "idle" | "prompting" | "loading" | "granted" | "denied" | "unavailable" | "timeout";

export type GeoResult = {
  status: GeoStatus;
  error: string | null;
  accuracy: number | null;
  request: () => void;
  watch: () => void;
  stopWatch: () => void;
};

export function useGeolocation(autoRequest = true): GeoResult {
  const [status, setStatus] = useState<GeoStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [watchId, setWatchId] = useState<number | null>(null);

  const updateLocation = useCallback(async (lat: number, lng: number, acc: number) => {
    setAccuracy(acc);
    try {
      const geo = await getAddressFromCoords(lat, lng);
      useAppStore.setState({
        userLocation: {
          lat,
          lng,
          address: geo.address || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        },
      });
    } catch {
      useAppStore.setState({
        userLocation: {
          lat,
          lng,
          address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        },
      });
    }
  }, []);

  const fallbackIpLocation = useCallback(async () => {
    try {
      const r = await fetch("https://ipapi.co/json/");
      const j = await r.json();
      if (j.latitude && j.longitude) {
        await updateLocation(j.latitude, j.longitude, 10000);
        setStatus("granted");
        return true;
      }
    } catch {}
    return false;
  }, [updateLocation]);

  const request = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("unavailable");
      setError("Geolocation not supported by browser");
      fallbackIpLocation();
      return;
    }

    setStatus("prompting");
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, accuracy: acc } = pos.coords;
        await updateLocation(latitude, longitude, acc);
        setStatus("granted");
      },
      async (err) => {
        if (err.code === 1) {
          setStatus("denied");
          setError("Location permission denied. Please enable in browser settings.");
          await fallbackIpLocation();
        } else if (err.code === 2) {
          setStatus("unavailable");
          setError("Location unavailable. Using approximate location.");
          await fallbackIpLocation();
        } else if (err.code === 3) {
          setStatus("timeout");
          setError("Location request timed out. Retrying with approximate...");
          await fallbackIpLocation();
        } else {
          setStatus("unavailable");
          setError("Could not get location");
          await fallbackIpLocation();
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  }, [updateLocation, fallbackIpLocation]);

  const watch = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    if (watchId !== null) return;

    const id = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude, longitude, accuracy: acc } = pos.coords;
        await updateLocation(latitude, longitude, acc);
        setStatus("granted");
      },
      (err) => {
        console.warn("Watch position error:", err.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 5000,
      }
    );
    setWatchId(id);
  }, [watchId, updateLocation]);

  const stopWatch = useCallback(() => {
    if (watchId !== null && typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
  }, [watchId]);

  useEffect(() => {
    if (!autoRequest) return;
    if (typeof window === "undefined") return;
    const t = setTimeout(request, 800);
    return () => clearTimeout(t);
  }, [autoRequest, request]);

  useEffect(() => {
    return () => {
      if (watchId !== null && typeof navigator !== "undefined" && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  return { status, error, accuracy, request, watch, stopWatch };
}
