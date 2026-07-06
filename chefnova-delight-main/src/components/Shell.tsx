import { motion } from "framer-motion";

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <motion.main
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -12 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="min-h-screen pb-24 md:pb-8"
    >
      {children}
    </motion.main>
  );
}

export function Brand({ size = 32 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span style={{ fontSize: size }}>👨‍🍳</span>
      <span className="text-gradient-brand font-extrabold tracking-tight" style={{ fontSize: size }}>ChefNova</span>
    </span>
  );
}
