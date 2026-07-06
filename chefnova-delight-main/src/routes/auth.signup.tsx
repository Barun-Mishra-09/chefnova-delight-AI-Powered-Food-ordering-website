import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { Mail, Lock, User as UserIcon, Phone } from "lucide-react";
import { useAuthStore, useCelebrationStore } from "@/stores";
import { AuthShell, Field, SubmitButton } from "./auth.login";

export const Route = createFileRoute("/auth/signup")({
  head: () => ({ meta: [{ title: "Create account — ChefNova" }] }),
  component: Signup,
});

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile"),
  password: z.string().min(8, "Use at least 8 characters"),
  confirm: z.string(),
  agree: z.literal(true, { message: "Please accept the terms" } as any),
}).refine((d) => d.password === d.confirm, { message: "Passwords don't match", path: ["confirm"] });

function strength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^a-zA-Z0-9]/.test(pw)) score++;
  return score; // 0-4
}
const STR_LABELS = ["Weak", "Fair", "Good", "Strong", "Strong"];
const STR_COLORS = ["bg-red-500", "bg-amber-500", "bg-blue-500", "bg-green-500", "bg-green-500"];

function Signup() {
  const navigate = useNavigate();
  const signup = useAuthStore((s) => s.signup);
  const celebrate = useCelebrationStore((s) => s.show);
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", password: "", confirm: "", agree: false as any },
    mode: "onTouched",
  });
  const pw = form.watch("password");
  const score = strength(pw);

  async function onSubmit(values: z.infer<typeof schema>) {
    setLoading(true);
    try { await signup({ name: values.name, email: values.email, phone: values.phone, password: values.password }); celebrate("signup"); navigate({ to: "/home" }); }
    catch { toast.error("Signup failed"); } finally { setLoading(false); }
  }

  return (
    <AuthShell>
      <div className="text-center">
        <div className="text-5xl">👨‍🍳</div>
        <h1 className="text-gradient-brand mt-2 text-3xl font-extrabold">Create account</h1>
        <p className="mt-1 text-sm text-muted-foreground">Join the ChefNova family 🎊</p>
      </div>
      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-3">
        <Field icon={<UserIcon size={16} />} error={form.formState.errors.name?.message}>
          <input {...form.register("name")} placeholder="Full name" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        </Field>
        <Field icon={<Mail size={16} />} error={form.formState.errors.email?.message}>
          <input {...form.register("email")} type="email" placeholder="Email" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        </Field>
        <Field icon={<Phone size={16} />} error={form.formState.errors.phone?.message}>
          <span className="text-sm text-muted-foreground">🇮🇳 +91</span>
          <input {...form.register("phone")} inputMode="numeric" maxLength={10} placeholder="9876543210" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        </Field>
        <Field icon={<Lock size={16} />} error={form.formState.errors.password?.message}>
          <input {...form.register("password")} type="password" placeholder="Password" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        </Field>
        {pw && (
          <div className="px-1">
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((i) => <div key={i} className={`h-1 flex-1 rounded ${i < score ? STR_COLORS[score - 1] : "bg-white/10"}`} />)}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">{STR_LABELS[Math.max(0, score - 1)]}</p>
          </div>
        )}
        <Field icon={<Lock size={16} />} error={form.formState.errors.confirm?.message}>
          <input {...form.register("confirm")} type="password" placeholder="Confirm password" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        </Field>
        <label className="flex items-start gap-2 px-1 text-xs text-muted-foreground">
          <input type="checkbox" {...form.register("agree")} className="mt-0.5 accent-primary" />
          <span>I agree to the <span className="text-primary">Terms</span> & <span className="text-primary">Privacy Policy</span></span>
        </label>
        {form.formState.errors.agree && <p className="px-1 text-xs text-destructive">{(form.formState.errors.agree.message as any) ?? "Please accept the terms"}</p>}
        <SubmitButton loading={loading}>Create Account</SubmitButton>
      </form>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account? <Link to="/auth/login" className="text-primary font-semibold hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}
