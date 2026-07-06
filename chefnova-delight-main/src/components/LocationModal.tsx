import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Search, X, Check, Loader2, Navigation, Home, Landmark, Briefcase, Plus, Trash2, Star } from "lucide-react";
import toast from "react-hot-toast";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { useAppStore, useAddressStore } from "@/stores";
import { searchLocations, getAddressFromCoords } from "@/lib/opencage";

const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41],
});

function MapClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click(e) { onPick(e.latlng.lat, e.latlng.lng); } });
  return null;
}

function RecenterMap({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => { if (lat && lng) map.setView([lat, lng], 16); }, [lat, lng, map]);
  return null;
}

const LABELS = [
  { id: "Home", icon: Home },
  { id: "Work", icon: Briefcase },
  { id: "Other", icon: MapPin },
];

export function LocationModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [view, setView] = useState<"list" | "add">("list");
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Array<{ formatted: string; lat: number; lng: number }>>([]);
  const [loading, setLoading] = useState(false);
  const [pickedLat, setPickedLat] = useState<number | null>(null);
  const [pickedLng, setPickedLng] = useState<number | null>(null);
  const [pickedAddress, setPickedAddress] = useState<string>("");
  const [addressLoading, setAddressLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [houseNo, setHouseNo] = useState("");
  const [landmark, setLandmark] = useState("");
  const [label, setLabel] = useState("Home");

  const setLocation = (l: any) => useAppStore.setState({ userLocation: l });
  const { addresses, loadAddresses, saveAddress, deleteAddress, setDefault } = useAddressStore();

  useEffect(() => { if (open) loadAddresses(); }, [open]);

  useEffect(() => {
    if (open) setView(addresses.length > 0 ? "list" : "add");
  }, [open, addresses.length]);

  useEffect(() => {
    if (view === "add" && pickedLat === null) {
      setPickedLat(20.5937); setPickedLng(78.9629);
    }
  }, [view]);

  useEffect(() => {
    if (q.length < 3) { setResults([]); return; }
    setLoading(true);
    const t = setTimeout(async () => {
      const r = await searchLocations(q); setResults(r); setLoading(false);
    }, 400);
    return () => clearTimeout(t);
  }, [q]);

  async function handlePick(lat: number, lng: number) {
    setPickedLat(lat); setPickedLng(lng); setAddressLoading(true);
    try {
      const geo = await getAddressFromCoords(lat, lng);
      setPickedAddress(geo.address);
    } catch {
      setPickedAddress(lat.toFixed(4) + ", " + lng.toFixed(4));
    }
    setAddressLoading(false);
  }

  function detectGPS() {
    if (!navigator.geolocation) { toast.error("GPS not supported"); return; }
    setGpsLoading(true);
    toast.loading("Getting your location...", { id: "gps" });
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        toast.dismiss("gps");
        toast.success("Location detected!");
        await handlePick(pos.coords.latitude, pos.coords.longitude);
        setGpsLoading(false);
      },
      (err) => {
        toast.dismiss("gps");
        toast.error(err.code === 1 ? "Permission denied" : "Could not get location");
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  }

  async function handleSave() {
    if (pickedLat === null || pickedLng === null) { toast.error("Pick location on map"); return; }
    if (!houseNo.trim()) { toast.error("Enter house/flat number"); return; }
    setSaving(true);
    try {
      const fullAddress = [
        houseNo.trim(),
        landmark.trim() ? "Near " + landmark.trim() : "",
        pickedAddress,
      ].filter(Boolean).join(", ");
      const saved = await saveAddress({
        label, houseNo: houseNo.trim(), landmark: landmark.trim(),
        areaAddress: pickedAddress, fullAddress,
        lat: pickedLat, lng: pickedLng,
      });
      setLocation({ lat: saved.lat, lng: saved.lng, address: saved.fullAddress });
      toast.success("Address saved!");
      setHouseNo(""); setLandmark(""); setLabel("Home");
      setView("list");
    } catch (e: any) {
      toast.error(e.message || "Failed to save");
    }
    setSaving(false);
  }

  function selectAddress(a: any) {
    setLocation({ lat: a.lat, lng: a.lng, address: a.fullAddress });
    toast.success("Delivering to " + a.label);
    onClose();
  }

  async function handleDelete(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm("Delete this address?")) return;
    try { await deleteAddress(id); toast.success("Address deleted"); }
    catch (err: any) { toast.error(err.message); }
  }

  async function handleSetDefault(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await setDefault(id);
      const a = addresses.find((x) => x.id === id);
      if (a) setLocation({ lat: a.lat, lng: a.lng, address: a.fullAddress });
      toast.success("Default updated");
    } catch (err: any) { toast.error(err.message); }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm md:items-center"
        >
          <motion.div
            initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 60 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-border bg-card md:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-border p-4">
              <h3 className="text-lg font-bold">
                {view === "list" ? "Saved Addresses" : "Add New Address"}
              </h3>
              <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full bg-muted">
                <X size={14} />
              </button>
            </div>

            {view === "list" ? (
              <>
                <div className="flex-1 overflow-y-auto p-4">
                  {addresses.length === 0 ? (
                    <div className="py-8 text-center">
                      <MapPin size={40} className="mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">No saved addresses yet</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {addresses.map((a) => {
                        const Icon = LABELS.find(l => l.id === a.label)?.icon || MapPin;
                        return (
                          <div
                            key={a.id}
                            onClick={() => selectAddress(a)}
                            role="button"
                            className="glass flex w-full cursor-pointer items-start gap-3 rounded-xl border border-border p-3 text-left transition hover:border-primary"
                          >
                            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                              <Icon size={16} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-sm">{a.label}</p>
                                {a.isDefault && (
                                  <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-medium text-primary">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                                {a.fullAddress}
                              </p>
                            </div>
                            <div className="flex flex-col gap-1">
                              {!a.isDefault && (
                                <button
                                  onClick={(e) => handleSetDefault(a.id, e)}
                                  className="grid h-7 w-7 place-items-center rounded-full hover:bg-muted"
                                  title="Set default"
                                >
                                  <Star size={12} />
                                </button>
                              )}
                              <button
                                onClick={(e) => handleDelete(a.id, e)}
                                className="grid h-7 w-7 place-items-center rounded-full text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                <div className="border-t border-border p-4">
                  <button
                    onClick={() => setView("add")}
                    className="bg-gradient-brand flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white"
                  >
                    <Plus size={16} /> Add New Address
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-4">
                  <button
                    onClick={detectGPS} disabled={gpsLoading}
                    className="bg-gradient-brand mb-3 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {gpsLoading ? <Loader2 size={16} className="animate-spin" /> : <Navigation size={16} />}
                    {gpsLoading ? "Getting location..." : "Use my current location"}
                  </button>

                  <div className="relative mb-3">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      value={q} onChange={(e) => setQ(e.target.value)}
                      placeholder="Search area, street, landmark..."
                      className="w-full rounded-xl bg-muted py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  {q.length >= 3 && (
                    <div className="mb-3 max-h-32 space-y-1 overflow-y-auto rounded-lg border border-border">
                      {loading && <p className="p-3 text-center text-xs text-muted-foreground">Searching...</p>}
                      {!loading && results.length === 0 && (
                        <p className="p-3 text-center text-xs text-muted-foreground">No results</p>
                      )}
                      {results.map((r, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            handlePick(r.lat, r.lng);
                            setPickedAddress(r.formatted);
                            setQ(""); setResults([]);
                          }}
                          className="flex w-full items-start gap-2 rounded-lg p-2.5 text-left text-sm hover:bg-muted"
                        >
                          <MapPin size={14} className="mt-0.5 shrink-0 text-primary" />
                          <span className="line-clamp-2">{r.formatted}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {pickedLat !== null && pickedLng !== null && (
                    <div className="relative mb-3 h-48 overflow-hidden rounded-xl border border-border">
                      <MapContainer
                        center={[pickedLat, pickedLng]} zoom={16}
                        style={{ height: "100%", width: "100%" }} scrollWheelZoom={true}
                      >
                        <TileLayer
                          attribution='&copy; OpenStreetMap'
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <Marker position={[pickedLat, pickedLng]} icon={icon} />
                        <MapClickHandler onPick={handlePick} />
                        <RecenterMap lat={pickedLat} lng={pickedLng} />
                      </MapContainer>
                      <div className="pointer-events-none absolute left-2 top-2 rounded-md bg-black/70 px-2 py-1 text-[10px] text-white">
                        Tap on map to adjust pin
                      </div>
                    </div>
                  )}

                  <div className="mb-3 rounded-xl bg-muted p-3">
                    <p className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">Area</p>
                    <div className="flex items-start gap-2">
                      <MapPin size={14} className="mt-0.5 shrink-0 text-primary" />
                      {addressLoading ? (
                        <span className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Loader2 size={12} className="animate-spin" /> Loading...
                        </span>
                      ) : (
                        <span className="text-sm">{pickedAddress || "Pick location on map"}</span>
                      )}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">Save as</label>
                    <div className="flex gap-2">
                      {LABELS.map((l) => {
                        const Icon = l.icon;
                        return (
                          <button
                            key={l.id}
                            onClick={() => setLabel(l.id)}
                            className={"flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-medium transition " +
                              (label === l.id ? "border-primary bg-primary/10 text-primary" : "border-border bg-muted")}
                          >
                            <Icon size={12} /> {l.id}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mb-2">
                    <label className="mb-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                      <Home size={12} /> House / Flat / Building <span className="text-destructive">*</span>
                    </label>
                    <input
                      value={houseNo} onChange={(e) => setHouseNo(e.target.value)}
                      placeholder="e.g. Flat 302, ABC Apartments"
                      className="w-full rounded-xl bg-muted p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="mb-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                      <Landmark size={12} /> Landmark (optional)
                    </label>
                    <input
                      value={landmark} onChange={(e) => setLandmark(e.target.value)}
                      placeholder="e.g. Near XYZ School"
                      className="w-full rounded-xl bg-muted p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="flex gap-2 border-t border-border p-4">
                  <button
                    onClick={() => setView("list")}
                    className="rounded-xl border border-border bg-muted px-4 py-3 text-sm font-semibold"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving || pickedLat === null || !houseNo.trim()}
                    className="bg-gradient-brand flex flex-1 items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white disabled:opacity-50"
                  >
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                    {saving ? "Saving..." : "Save Address"}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
