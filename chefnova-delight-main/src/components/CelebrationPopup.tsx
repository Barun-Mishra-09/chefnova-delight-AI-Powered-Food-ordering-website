"use client";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useCelebrationStore, type CelebrationType } from "@/stores";
import { useNavigate } from "@tanstack/react-router";

const PARTICLE_SETS: Record<CelebrationType, string[]> = {
  order: ["🍕","🍔","🍗","🍜","🥘","🍰","🎉","🎊","✨","⭐","🌟","🥗","🍱","🌮","🥙","🍟","🍩","🧁"],
  payment: ["💰","💵","🪙","✨","🎉","🎊","⭐","💎","🏆","🌟","💫","🎁","💸","🥳"],
  booking: ["🍽️","🪑","📅","✨","🎉","🎊","🥂","🍾","🌟","⭐","🕯️","💐"],
  signup: ["🎉","🎊","✨","🌟","⭐","🚀","👋","💛","🎁","🎈","💫","🥳"],
  first_order: ["🎉","🎊","🍕","🍔","🍗","✨","⭐","🌟","🏆","💎","🥳","💖","🎁","🎈","🌈","💫","🎀"]
};

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export function CelebrationPopup() {
  const { isVisible, type, data, hide } = useCelebrationStore();
  const navigate = useNavigate();
  const count = type === "first_order" ? 90 : 70;
  const emojis = PARTICLE_SETS[type] || PARTICLE_SETS.order;
  const isCod = data.method === "cod";

  const title = useMemo(() => {
    if (type === "payment") return isCod ? "Order Placed!" : "Payment Successful!";
    if (type === "first_order") return "Welcome to ChefNova Family!";
    if (type === "booking") return "Table Booked!";
    if (type === "signup") return "Welcome aboard!";
    return "Order Placed!";
  }, [type, isCod]);

  const subtitle = useMemo(() => {
    if (type === "payment" || type === "first_order") {
      const amount = data.amount || 0;
      const points = data.points || 50;
      if (isCod) return "Rs " + amount + " to pay on delivery  +" + points + " loyalty points";
      const m = (data.method || "card").toString().split(":")[0];
      return "Rs " + amount + " paid via " + m + "  +" + points + " loyalty points";
    }
    return "";
  }, [type, data, isCod]);

  const winW = typeof window !== "undefined" ? window.innerWidth : 800;
  const winH = typeof window !== "undefined" ? window.innerHeight : 600;

  const particles = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        emoji: emojis[i % emojis.length],
        sx: rand(-30, 30),
        sy: rand(-20, 20),
        ex: rand(-winW / 2, winW / 2),
        ey: rand(-winH, -100),
        rot: rand(-1080, 1080),
        delay: rand(0, 0.5),
        duration: rand(2.5, 4.5),
        size: rand(22, 46)
      })),
    [count, emojis, winW, winH, isVisible]
  );

  const confetti = useMemo(
    () =>
      Array.from({ length: 80 }).map((_, i) => ({
        id: i,
        color: ["#FF6B35", "#FFD700", "#FF3D71", "#00D68F", "#0095FF", "#B983FF", "#FFA502"][i % 7],
        left: rand(0, 100),
        delay: rand(0, 1.5),
        duration: rand(2.5, 5),
        rot: rand(0, 1080),
        w: rand(6, 14),
        h: rand(10, 22)
      })),
    [isVisible]
  );

  useEffect(() => {
    if (isVisible) {
      const t = setTimeout(hide, 7000);
      return () => clearTimeout(t);
    }
  }, [isVisible, hide]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black/70 backdrop-blur-md"
          onClick={hide}
        >
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 3, opacity: [0, 0.5, 0] }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(circle at center, rgba(255,107,53,0.5), transparent 60%)" }}
          />

          {confetti.map((c) => (
            <motion.div
              key={"c" + c.id}
              className="pointer-events-none absolute top-0 rounded-sm"
              style={{ left: c.left + "%", width: c.w, height: c.h, background: c.color }}
              initial={{ y: -50, rotate: 0, opacity: 1 }}
              animate={{ y: winH + 100, rotate: c.rot, opacity: [1, 1, 0] }}
              transition={{ delay: c.delay, duration: c.duration, ease: "easeIn" }}
            />
          ))}

          {particles.map((p) => (
            <motion.span
              key={p.id}
              className="pointer-events-none absolute select-none"
              style={{ fontSize: p.size, left: "50%", top: "50%" }}
              initial={{ x: p.sx, y: p.sy, rotate: 0, opacity: 0, scale: 0 }}
              animate={{ x: p.ex, y: p.ey, rotate: p.rot, opacity: [0, 1, 1, 0], scale: [0, 1.3, 1, 0.8] }}
              transition={{ delay: p.delay, duration: p.duration, ease: "easeOut" }}
            >
              {p.emoji}
            </motion.span>
          ))}

          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 60 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 18 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 mx-4 w-full max-w-sm rounded-3xl border border-white/10 bg-zinc-900 p-8 text-center shadow-2xl"
          >
            <motion.div
              className="pointer-events-none absolute inset-0 rounded-3xl"
              style={{ boxShadow: "0 0 80px rgba(255,107,53,0.5)" }}
              animate={{ opacity: [0.4, 0.9, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
            />

            <button
              onClick={hide}
              className="absolute right-4 top-4 z-20 grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white/70 hover:bg-white/20"
            >
              <X size={14} />
            </button>

            <div className="relative mx-auto mb-4 h-24 w-24">
              <motion.div
                className="absolute inset-0 rounded-full bg-green-500"
                animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 12 }}
                className="relative grid h-24 w-24 place-items-center rounded-full bg-green-500 shadow-lg shadow-green-500/50"
              >
                <motion.svg
                  width="52"
                  height="52"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <motion.path
                    d="M5 12l5 5 9-11"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.5, duration: 0.6, ease: "easeInOut" }}
                  />
                </motion.svg>
              </motion.div>
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.4 }}
              className="text-gradient-brand text-3xl font-extrabold"
            >
              {title}
            </motion.h2>

            {subtitle ? (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.4 }}
                className="mt-3 text-sm text-white/70"
              >
                {subtitle}
              </motion.p>
            ) : null}

            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 1, type: "spring", stiffness: 200 }}
              className="my-4 text-5xl"
            >
              🏆
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.4 }}
              className="mt-4 flex flex-col gap-2"
            >
              {data.orderNumber ? (
                <button
                  onClick={() => {
                    hide();
                    navigate({ to: "/tracking/$orderId", params: { orderId: data.orderNumber } });
                  }}
                  className="bg-gradient-brand w-full rounded-xl py-3 font-semibold text-white shadow-lg shadow-orange-500/40 transition active:scale-95"
                >
                  Track Order
                </button>
              ) : null}
              <button
                onClick={() => {
                  hide();
                  navigate({ to: "/home" });
                }}
                className="w-full rounded-xl border border-white/15 bg-white/5 py-3 font-medium text-white/90 transition hover:bg-white/10"
              >
                Back to Home
              </button>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
