import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAuthStore, useCelebrationStore } from "@/stores";
import { AuthShell } from "./auth.login";

export const Route = createFileRoute("/auth/otp")({
  head: () => ({ meta: [{ title: "Verify OTP — ChefNova" }] }),
  validateSearch: (s: Record<string, unknown>) => ({ phone: typeof s.phone === "string" ? s.phone : undefined }),
  component: Otp,
});

function Otp() {
  const navigate = useNavigate();
  const { phone } = Route.useSearch();
  const signup = useAuthStore((s) => s.signup);
  const celebrate = useCelebrationStore((s) => s.show);

  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [seconds, setSeconds] = useState(30);
  const [loading, setLoading] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => { const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000); return () => clearInterval(t); }, []);

  function setAt(i: number, v: string) {
    const arr = [...digits]; arr[i] = v.replace(/\D/g, "").slice(-1); setDigits(arr);
    if (v && i < 5) refs.current[i + 1]?.focus();
  }
  function onKey(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
  }
  function onPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const v = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!v) return; e.preventDefault();
    const arr = ["", "", "", "", "", ""]; v.split("").forEach((d, i) => (arr[i] = d)); setDigits(arr);
    refs.current[Math.min(v.length, 5)]?.focus();
  }

  async function verify() {
    if (digits.join("").length !== 6) { toast.error("Enter all 6 digits"); return; }
    setLoading(true);
    try { await signup({ name: "Foodie", email: phone ? `${phone}@chefnova.com` : "user@chefnova.com", phone }); celebrate("signup"); navigate({ to: "/home" }); }
    finally { setLoading(false); }
  }

  return (
    <AuthShell>
      <div className="text-center">
        <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 2, repeat: Infinity }} className="text-5xl">📧</motion.div>
        <h1 className="mt-2 text-2xl font-bold">Verify Your Account</h1>
        <p className="mt-1 text-sm text-muted-foreground">Code sent to {phone ? `+91 ${phone}` : "your phone"}</p>
      </div>

      <div onPaste={onPaste} className="mt-7 flex justify-center gap-2">
        {digits.map((d, i) => (
          <input key={i} ref={(el) => { refs.current[i] = el; }} value={d}
            onChange={(e) => setAt(i, e.target.value)} onKeyDown={(e) => onKey(i, e)}
            inputMode="numeric" maxLength={1}
            className="glass h-14 w-12 rounded-xl text-center text-xl font-bold outline-none ring-primary focus:ring-2" />
        ))}
      </div>

      <div className="mt-4 text-center text-xs text-muted-foreground">
        {seconds > 0 ? `Resend in ${seconds}s` : <button onClick={() => setSeconds(30)} className="text-primary font-semibold hover:underline">Resend code</button>}
      </div>

      <motion.button onClick={verify} disabled={loading} whileTap={{ scale: 0.97 }}
        className="bg-gradient-brand mt-6 flex w-full items-center justify-center rounded-xl py-3 text-sm font-bold text-white shadow-lg shadow-orange-600/30 disabled:opacity-70">
        Verify
      </motion.button>
    </AuthShell>
  );
}
