import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Bell, Package, Sparkles, Tag, Settings2 } from "lucide-react";
import { useAppStore } from "@/stores";
import { PageShell } from "@/components/Shell";
import { PageHeader, EmptyState } from "@/components/PageHeader";

export const Route = createFileRoute("/notifications")({
  head: () => ({ meta: [{ title: "Notifications — ChefNova" }] }),
  component: NotificationsPage,
});

const iconFor = (t: string) =>
  t === "order" ? Package : t === "offer" ? Tag : t === "ai" ? Sparkles : Bell;

function relTime(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

function NotificationsPage() {
  const { notifications, markAllRead } = useAppStore();

  return (
    <PageShell>
      <PageHeader
        title="Notifications"
        subtitle={`${notifications.filter((n) => !n.read).length} unread`}
        right={
          <button onClick={markAllRead} className="rounded-full border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent">
            Mark all read
          </button>
        }
      />
      <div className="mx-auto max-w-2xl px-4 py-4">
        {notifications.length === 0 ? (
          <EmptyState icon="🔔" title="No notifications yet" body="Order updates, deals and AI picks will show up here." />
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {notifications.map((n, i) => {
              const Icon = iconFor(n.type);
              return (
                <motion.li
                  key={n.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className={`flex gap-3 p-4 ${n.read ? "" : "bg-accent/20"}`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background">
                    <Icon size={18} className="text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{n.body}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">{relTime(n.time)}</p>
                  </div>
                  {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />}
                </motion.li>
              );
            })}
          </ul>
        )}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Settings2 size={14} /> Manage in Settings → Notifications
        </div>
      </div>
    </PageShell>
  );
}
