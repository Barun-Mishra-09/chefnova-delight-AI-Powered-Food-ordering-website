import { useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export function BackButton({ to, className = "" }: { to?: string; className?: string }) {
  const router = useRouter();
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.05 }}
      onClick={() => (to ? router.navigate({ to: to as any }) : router.history.back())}
      aria-label="Back"
      className={`glass flex h-11 w-11 items-center justify-center rounded-full text-foreground shadow-lg ${className}`}
    >
      <ArrowLeft size={20} />
    </motion.button>
  );
}
