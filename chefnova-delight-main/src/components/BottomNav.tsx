import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Search, ShoppingCart, Package, User } from "lucide-react";
import { motion } from "framer-motion";
import { useCartStore } from "@/stores";

const tabs = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/search", label: "Search", icon: Search },
  { to: "/cart", label: "Cart", icon: ShoppingCart, badge: true },
  { to: "/orders", label: "Orders", icon: Package },
  { to: "/profile", label: "Profile", icon: User },
];

export function BottomNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const cartCount = useCartStore((s) => s.items.reduce((a, c) => a + c.quantity, 0));
  const hidden = ["/", "/auth"].some((p) => path === p || path.startsWith("/auth")) || path.startsWith("/admin");
  if (hidden) return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40">
      <div className="glass-strong flex w-full items-stretch justify-between border-t border-border/50 px-4 pb-3 pt-2">
        {tabs.map((t) => {
          const active = path === t.to || (t.to !== "/home" && path.startsWith(t.to));
          const Icon = t.icon;
          return (
            <Link key={t.to} to={t.to} className="relative flex flex-1 flex-col items-center gap-1 py-2">
              <div className="relative">
                <Icon size={22} className={active ? "text-primary" : "text-muted-foreground"} />
                {t.badge && cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    className="bg-gradient-brand absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </div>
              <span className={"text-[11px] font-medium " + (active ? "text-primary" : "text-muted-foreground")}>{t.label}</span>
              {active && (
                <motion.span
                  layoutId="navdot"
                  className="bg-gradient-brand absolute -bottom-1 h-1 w-8 rounded-full"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
