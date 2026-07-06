import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Users, Calendar, Clock, MapPin } from "lucide-react";
import { restaurants } from "@/lib/seed";
import { PageShell } from "@/components/Shell";
import { PageHeader } from "@/components/PageHeader";
import { useCelebrationStore } from "@/stores";
import toast from "react-hot-toast";

export const Route = createFileRoute("/dine-in")({
  head: () => ({ meta: [{ title: "Dine-in — ChefNova" }] }),
  component: DineInPage,
});

const TIMES = ["12:30", "13:00", "13:30", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"];

function DineInPage() {
  const [restId, setRestId] = useState(restaurants[0].id);
  const [people, setPeople] = useState(2);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("19:30");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const celebrate = useCelebrationStore((s) => s.show);

  const rest = useMemo(() => restaurants.find((r) => r.id === restId)!, [restId]);
  const today = new Date().toISOString().slice(0, 10);

  const book = () => {
    if (!name.trim() || phone.length < 10) return toast.error("Enter valid name and phone");
    celebrate("booking", { restaurant: rest.name, people, date, time });
    toast.success("Table reserved!");
  };

  return (
    <PageShell>
      <PageHeader title="Reserve a table" subtitle="Skip the wait — book ahead" />
      <div className="mx-auto max-w-3xl space-y-5 px-4 py-4">
        <section className="rounded-2xl border border-border bg-card p-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Restaurant</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {restaurants.map((r) => (
              <button
                key={r.id}
                onClick={() => setRestId(r.id)}
                className={`overflow-hidden rounded-xl border text-left transition ${r.id === restId ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-primary/40"}`}
              >
                <img src={r.cover} alt="" className="h-20 w-full object-cover" />
                <div className="p-2">
                  <p className="truncate text-sm font-semibold">{r.name}</p>
                  <p className="truncate text-[11px] text-muted-foreground">⭐ {r.rating} • {r.crowd}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Users size={16} className="text-primary" /> Guests</h3>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <button
                key={n}
                onClick={() => setPeople(n)}
                className={`h-10 min-w-10 rounded-full border px-3 text-sm font-medium ${n === people ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/40"}`}
              >
                {n}
              </button>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <section className="rounded-2xl border border-border bg-card p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Calendar size={16} className="text-primary" /> Date</h3>
            <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary/50" />
          </section>
          <section className="rounded-2xl border border-border bg-card p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Clock size={16} className="text-primary" /> Time</h3>
            <div className="flex flex-wrap gap-2">
              {TIMES.map((t) => (
                <button key={t} onClick={() => setTime(t)}
                  className={`rounded-full border px-3 py-1.5 text-sm ${t === time ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/40"}`}>
                  {t}
                </button>
              ))}
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-border bg-card p-5">
          <h3 className="mb-3 text-sm font-semibold">Contact details</h3>
          <div className="grid grid-cols-2 gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="col-span-2 rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary/50" />
            <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="Phone" inputMode="numeric" className="col-span-2 rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary/50" />
          </div>
        </section>

        <div className="sticky bottom-24 z-20 flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-lg backdrop-blur md:bottom-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{rest.name}</p>
            <p className="truncate text-xs text-muted-foreground flex items-center gap-1"><MapPin size={11} /> {rest.address}</p>
            <p className="mt-0.5 text-xs">{people} guests • {new Date(date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} • {time}</p>
          </div>
          <button onClick={book} className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground">
            Reserve
          </button>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Prefer delivery? <Link to="/home" className="font-semibold text-primary">Order for pickup or home →</Link>
        </p>
      </div>
    </PageShell>
  );
}
