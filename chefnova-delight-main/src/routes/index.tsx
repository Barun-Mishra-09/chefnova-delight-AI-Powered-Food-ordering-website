import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "ChefNova" }] }),
  component: Splash,
});

const FLOATERS = ["🍕","🍔","🍣","🍜","🥘","🍰","🌮","🍱","🍟","🥤","🍗","🥗","🍎","🧁","🍩","🍤","🌯","🥟","🍳","🍛","🍙","🥨","🍪","🍦","🍫"];

function Splash() {
  const navigate = useNavigate();
  const loadSession = useAuthStore((s) => s.loadSession);
  const [progress, setProgress] = useState(0);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    loadSession().finally(() => setChecked(true));
  }, [loadSession]);

  useEffect(() => {
    if (!checked) return;
    const start = Date.now();
    const i = setInterval(() => {
      const p = Math.min(100, ((Date.now() - start) / 2500) * 100);
      setProgress(p);
      if (p >= 100) {
        clearInterval(i);
        setTimeout(() => {
          const isAuthed = useAuthStore.getState().isAuthenticated;
          navigate({ to: isAuthed ? "/home" : "/auth/login", replace: true });
        }, 400);
      }
    }, 50);
    return () => clearInterval(i);
  }, [checked, navigate]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden" style={{ background: "radial-gradient(ellipse at center, #1A0F0A 0%, #0F0A06 70%)" }}>
      {FLOATERS.map((emoji, i) => (
        <motion.span
          key={i}
          className="absolute select-none opacity-70"
          style={{ left: (i * 4.3) % 100 + "%", fontSize: 28 + (i % 5) * 6 }}
          initial={{ y: "110vh", rotate: 0 }}
          animate={{ y: "-20vh", rotate: i % 2 ? 360 : -360 }}
          transition={{ duration: 9 + (i % 5), delay: i * 0.25, repeat: Infinity, ease: "linear" }}
        >{emoji}</motion.span>
      ))}

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 14 }}
          className="relative mb-6 flex h-32 w-32 items-center justify-center rounded-full"
          style={{ background: "linear-gradient(135deg,#FF6B35,#FFD700)", boxShadow: "0 0 60px rgba(255,107,53,0.5)" }}
        >
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(255,107,53,0.6) 0%, transparent 70%)" }}
          />
          <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[#0F0A06] text-6xl">👨‍🍳</div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="text-gradient-brand text-6xl font-extrabold tracking-tight"
        >ChefNova</motion.h1>

        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
          className="mt-3 text-base text-white/70"
        >Crafted with ❤️ • Delivered with 🚀</motion.p>

        <div className="mt-10 w-72">
          <div className="h-1 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full"
              style={{ background: "linear-gradient(90deg,#FF6B35,#FFD700)", width: progress + "%" }}
            />
          </div>
          <p className="mt-3 text-center text-xs text-white/50">Preparing your experience...</p>
        </div>
      </div>
    </div>
  );
}
