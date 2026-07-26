"use client";

import { useEffect, useState, useCallback } from "react";
import { fetchTickets, fetchStats, Ticket, Stats } from "@/lib/api";
import StatsBar from "@/components/StatsBar";
import TicketRow from "@/components/TicketRow";
import Link from "next/link";

const CATEGORIES = ["All", "Sales", "Support", "General"];
const STATUSES = ["All", "Open", "In Progress", "Resolved", "Closed"];

export default function AdminPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [t, s] = await Promise.all([
        fetchTickets({
          category: category === "All" ? undefined : category,
          status: status === "All" ? undefined : status,
          q: search || undefined,
        }),
        fetchStats(),
      ]);
      setTickets(t);
      setStats(s);
    } catch (e: any) {
      setError("Couldn't reach the backend. Is the Flask API running on port 5000?");
    } finally {
      setLoading(false);
    }
  }, [category, status, search]);

  useEffect(() => {
    load();
  }, [load]);

  function handleTicketChange(updated: Ticket) {
    setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  return (
    <main className="min-h-screen bg-paper">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-accent">
              Admin
            </span>
            <h1 className="mt-1 font-display text-2xl font-medium text-ink">Inquiry dashboard</h1>
          </div>
          <Link href="/" className="text-xs text-ink/40 hover:text-ink/70">
            ← Back to inquiry form
          </Link>
        </div>

        {stats && <StatsBar stats={stats} />}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <input
            className="input max-w-xs"
            placeholder="Search name, email, message…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="flex gap-1.5">
            {CATEGORIES.map((c) => (
              <FilterChip key={c} active={category === c} onClick={() => setCategory(c)} label={c} />
            ))}
          </div>
          <div className="flex gap-1.5">
            {STATUSES.map((s) => (
              <FilterChip key={s} active={status === s} onClick={() => setStatus(s)} label={s} />
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-2">
          {loading && <p className="py-8 text-center text-sm text-ink/40">Loading tickets…</p>}
          {error && <p className="py-8 text-center text-sm text-urgent">{error}</p>}
          {!loading && !error && tickets.length === 0 && (
            <p className="py-8 text-center text-sm text-ink/40">No tickets match these filters.</p>
          )}
          {!loading &&
            !error &&
            tickets.map((t) => <TicketRow key={t.id} ticket={t} onChange={handleTicketChange} />)}
        </div>
      </div>
    </main>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
        active ? "border-ink bg-ink text-white" : "border-line text-ink/60 hover:border-ink/40"
      }`}
    >
      {label}
    </button>
  );
}
