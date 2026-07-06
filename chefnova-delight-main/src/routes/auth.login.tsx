import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Mail, Lock, Eye, EyeOff, Phone, Loader2 } from "lucide-react";
import { useAuthStore } from "@/stores";
import { Brand } from "@/components/Shell";

export const Route = createFileRoute("/auth/login")({
  head: () => ({ meta: [{ title: "Sign in — ChefNova" }] }),
  component: Login,
});

const emailSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
const phoneSchema = z.object({ phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile") });

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background px-4 py-10">
      <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:radial-gradient(circle_at_20%_20%,#FF6B35,transparent_60%),radial-gradient(circle_at_80%_80%,#FFD700,transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 [background:repeating-conic-gradient(from_0deg,transparent_0_20deg,rgba(255,107,53,0.03)_20deg_40deg)]" />
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="glass-strong relative mx-auto w-full max-w-md rounded-3xl p-8 shadow-2xl shadow-black/50"
      >
        {children}
      </motion.div>
    </div>
  );
}

function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const googleLogin = useAuthStore((s) => s.loginWithGoogle);
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const emailForm = useForm({ resolver: zodResolver(emailSchema), defaultValues: { email: "", password: "" } });
  const phoneForm = useForm({ resolver: zodResolver(phoneSchema), defaultValues: { phone: "" } });

  async function onEmailSubmit(values: z.infer<typeof emailSchema>) {
    setLoading(true);
    try { await login(values.email, values.password); toast.success("Welcome back!"); navigate({ to: "/home" }); }
    catch { toast.error("Login failed"); } finally { setLoading(false); }
  }
  async function onPhoneSubmit(values: z.infer<typeof phoneSchema>) {
    setLoading(true);
    setTimeout(() => { setLoading(false); navigate({ to: "/auth/otp", search: { phone: values.phone } as any }); }, 600);
  }
  async function onGoogle() {
    setLoading(true);
    try { await googleLogin(); toast.success("Signed in with Google"); navigate({ to: "/home" }); }
    finally { setLoading(false); }
  }

  return (
    <AuthShell>
      <div className="text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.1 }} className="text-5xl">👨‍🍳</motion.div>
        <h1 className="text-gradient-brand mt-2 text-4xl font-extrabold">ChefNova</h1>
        <p className="mt-1 text-sm text-muted-foreground">Welcome back! 👋</p>
      </div>

      <div className="glass mt-6 grid grid-cols-2 gap-1 rounded-full p-1">
        {(["email", "phone"] as const).map((m) => (
          <button key={m} onClick={() => setMode(m)} className={`relative rounded-full py-2 text-sm font-medium transition ${mode === m ? "text-white" : "text-muted-foreground"}`}>
            {mode === m && <motion.span layoutId="modepill" className="bg-gradient-brand absolute inset-0 rounded-full" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
            <span className="relative">{m === "email" ? "✉️ Email" : "📱 Phone OTP"}</span>
          </button>
        ))}
      </div>

      {mode === "email" ? (
        <form onSubmit={emailForm.handleSubmit(onEmailSubmit)} className="mt-6 space-y-3">
          <Field icon={<Mail size={16} />} error={emailForm.formState.errors.email?.message}>
            <input {...emailForm.register("email")} type="email" placeholder="you@example.com" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
          </Field>
          <Field icon={<Lock size={16} />} error={emailForm.formState.errors.password?.message}
            right={<button type="button" onClick={() => setShowPw(!showPw)} className="text-muted-foreground">{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button>}>
            <input {...emailForm.register("password")} type={showPw ? "text" : "password"} placeholder="Password" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
          </Field>
          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-muted-foreground"><input type="checkbox" className="accent-primary" /> Remember me</label>
            <button type="button" className="text-primary hover:underline">Forgot password?</button>
          </div>
          <SubmitButton loading={loading}>Sign In</SubmitButton>
        </form>
      ) : (
        <form onSubmit={phoneForm.handleSubmit(onPhoneSubmit)} className="mt-6 space-y-3">
          <Field icon={<Phone size={16} />} error={phoneForm.formState.errors.phone?.message}>
            <span className="text-sm text-muted-foreground">🇮🇳 +91</span>
            <input {...phoneForm.register("phone")} inputMode="numeric" maxLength={10} placeholder="9876543210" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
          </Field>
          <SubmitButton loading={loading}>Send OTP</SubmitButton>
        </form>
      )}

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="h-px flex-1 bg-border" /> OR <div className="h-px flex-1 bg-border" />
      </div>

      <button onClick={onGoogle} disabled={loading} className="flex w-full items-center justify-center gap-3 rounded-xl bg-white py-3 text-sm font-semibold text-gray-900 transition hover:bg-gray-100 disabled:opacity-60">
        <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.5 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 18.9 13 24 13c3 0 5.8 1.1 7.9 3l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.4 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.4-11.2-8.1l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.1 5.6l6.2 5.2C41.8 35.4 44 30.2 44 24c0-1.3-.1-2.3-.4-3.5z"/></svg>
        Continue with Google
      </button>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        New to ChefNova? <Link to="/auth/signup" className="text-primary font-semibold hover:underline">Create account</Link>
      </p>
    </AuthShell>
  );
}

export function Field({ icon, error, right, children }: { icon: React.ReactNode; error?: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <motion.div animate={error ? { x: [-6, 6, -4, 4, 0] } : {}} className={`glass flex items-center gap-3 rounded-xl border px-3 py-3 ${error ? "border-destructive/60" : "border-white/10"}`}>
        <span className="text-muted-foreground">{icon}</span>
        {children}
        {right}
      </motion.div>
      {error && <p className="mt-1 pl-3 text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function SubmitButton({ loading, children }: { loading: boolean; children: React.ReactNode }) {
  return (
    <motion.button whileTap={{ scale: 0.97 }} disabled={loading} type="submit"
      className="bg-gradient-brand flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white shadow-lg shadow-orange-600/30 disabled:opacity-70">
      {loading ? <Loader2 className="animate-spin" size={18} /> : null}{children}
    </motion.button>
  );
}

export { AuthShell };
