import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function OfflineBanner() {
  // Start "online" on both server and client to avoid hydration mismatch;
  // reconcile on mount.
  const [online, setOnline] = useState(true);
  const [showBack, setShowBack] = useState(false);

  useEffect(() => {
    if (typeof navigator !== "undefined" && !navigator.onLine) setOnline(false);
    const on = () => { setOnline(true); setShowBack(true); setTimeout(() => setShowBack(false), 2500); };
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  return (
    <AnimatePresence>
      {!online && (
        <motion.div initial={{ y: -40 }} animate={{ y: 0 }} exit={{ y: -40 }}
          className="fixed inset-x-0 top-0 z-[80] bg-destructive px-4 py-2 text-center text-xs font-semibold text-destructive-foreground shadow-lg">
          You're offline. Some features are unavailable.
        </motion.div>
      )}
      {online && showBack && (
        <motion.div initial={{ y: -40 }} animate={{ y: 0 }} exit={{ y: -40 }}
          className="fixed inset-x-0 top-0 z-[80] bg-success px-4 py-2 text-center text-xs font-semibold text-success-foreground shadow-lg">
          Back online
        </motion.div>
      )}
    </AnimatePresence>
  );
}
