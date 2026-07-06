import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, Star, Home, Briefcase, MapPin, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { BackButton } from "@/components/BackButton";
import { PageShell } from "@/components/Shell";
import { LocationModal } from "@/components/LocationModal";
import { useAddressStore, useAppStore } from "@/stores";

export const Route = createFileRoute("/addresses")({
  head: () => ({ meta: [{ title: "Saved Addresses" }] }),
  component: AddressesPage,
});

const LABEL_ICONS: Record<string, any> = {
  Home: Home,
  Work: Briefcase,
  Other: MapPin,
};

function AddressesPage() {
  const { addresses, loading, loadAddresses, deleteAddress, setDefault } = useAddressStore();
  const setLocation = (l: any) => useAppStore.setState({ userLocation: l });
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    loadAddresses();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this address?")) return;
    try {
      await deleteAddress(id);
      toast.success("Address deleted");
    } catch (e: any) {
      toast.error(e.message || "Failed to delete");
    }
  }

  async function handleSetDefault(id: string) {
    try {
      await setDefault(id);
      const a = addresses.find((x) => x.id === id);
      if (a) setLocation({ lat: a.lat, lng: a.lng, address: a.fullAddress });
      toast.success("Default address updated");
    } catch (e: any) {
      toast.error(e.message || "Failed to update");
    }
  }

  function useAddress(a: any) {
    setLocation({ lat: a.lat, lng: a.lng, address: a.fullAddress });
    toast.success("Delivering to " + a.label);
  }

  return (
    <PageShell>
      <div className="px-4 pt-6">
        <div className="flex items-center justify-between">
          <BackButton to="/profile" />
          <button
            onClick={() => setModalOpen(true)}
            className="bg-gradient-brand flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-white shadow-lg"
          >
            <Plus size={14} /> New
          </button>
        </div>
        <h1 className="mt-4 text-2xl font-extrabold">Saved addresses</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your delivery locations</p>
      </div>

      <div className="mx-auto max-w-2xl space-y-3 px-4 pb-32 pt-4">
        {loading && (
          <div className="flex justify-center py-8">
            <Loader2 className="animate-spin text-primary" />
          </div>
        )}

        {!loading && addresses.length === 0 && (
          <div className="glass rounded-2xl p-8 text-center">
            <MapPin size={40} className="mx-auto mb-3 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No saved addresses yet</p>
            <button
              onClick={() => setModalOpen(true)}
              className="bg-gradient-brand mt-4 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            >
              + Add your first address
            </button>
          </div>
        )}

        {!loading && addresses.map((a) => {
          const Icon = LABEL_ICONS[a.label] || MapPin;
          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={"glass rounded-2xl border p-4 transition " + (a.isDefault ? "border-primary" : "border-border")}
            >
              <div className="flex items-start gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                  <Icon size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold">{a.label}</h3>
                    {a.isDefault && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{a.fullAddress}</p>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
                <button
                  onClick={() => useAddress(a)}
                  className="flex-1 rounded-lg bg-primary/10 py-2 text-xs font-semibold text-primary"
                >
                  Deliver here
                </button>
                {!a.isDefault && (
                  <button
                    onClick={() => handleSetDefault(a.id)}
                    className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-medium"
                    title="Set default"
                  >
                    <Star size={12} /> Set default
                  </button>
                )}
                <button
                  onClick={() => handleDelete(a.id)}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-destructive/30 text-destructive hover:bg-destructive/10"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      <LocationModal open={modalOpen} onClose={() => { setModalOpen(false); loadAddresses(); }} />
    </PageShell>
  );
}
