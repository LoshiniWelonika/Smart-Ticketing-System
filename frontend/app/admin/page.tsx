"use client";

import { useEffect, useState, useCallback } from "react";
import { fetchTickets, fetchStats, Ticket, Stats } from "@/lib/api";
import StatsBar from "@/components/StatsBar";
import TicketRow from "@/components/TicketRow";
import Link from "next/link";

const CATEGORIES = ["All", "Sales", "Support", "General"];
const STATUSES = ["All", "Open", "In Progress", "Resolved", "Closed"];

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [isShaking, setIsShaking] = useState(false);

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const auth = sessionStorage.getItem("admin_authenticated");
      setIsAuthenticated(auth === "true");
    }
  }, []);

  const load = useCallback(async () => {
    if (!isAuthenticated) return;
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
  }, [category, status, search, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      load();
    }
  }, [load, isAuthenticated]);

  function handleTicketChange(updated: Ticket) {
    setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (usernameInput === "admin" && passwordInput === "admin123") {
      sessionStorage.setItem("admin_authenticated", "true");
      setIsAuthenticated(true);
      setAuthError("");
    } else {
      setAuthError("Invalid username or password");
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("admin_authenticated");
    setIsAuthenticated(false);
    setUsernameInput("");
    setPasswordInput("");
  }

  if (isAuthenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4">
        <style>{`
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            20%, 60% { transform: translateX(-6px); }
            40%, 80% { transform: translateX(6px); }
          }
          .animate-shake {
            animation: shake 0.5s ease-in-out;
          }
        `}</style>
        <div
          className={`w-full max-w-md rounded-2xl bg-white p-8 shadow-card border border-line transition-all duration-300 ${
            isShaking ? "animate-shake" : ""
          }`}
        >
          <div className="text-center mb-8">
            <span className="font-mono text-xs uppercase tracking-widest text-accent font-semibold">
              Secure Access
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-ink tracking-tight">Admin Portal</h1>
            <p className="mt-2 text-sm text-ink/60">Log in to manage tickets and AI logs.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {authError && (
              <div className="rounded-lg bg-urgent/10 border border-urgent/20 p-3.5 text-sm text-urgent font-medium flex items-center gap-2">
                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                {authError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink/60 mb-2">
                Username
              </label>
              <input
                type="text"
                className="input"
                placeholder="Enter admin username"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink/60 mb-2">
                Password
              </label>
              <input
                type="password"
                className="input"
                placeholder="Enter password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-accent py-3 text-sm font-semibold text-white transition-all hover:bg-accent/90 active:scale-[0.98] shadow-sm flex items-center justify-center gap-2"
            >
              Sign In
            </button>
          </form>

          <div className="mt-8 text-center">
            <Link href="/" className="text-xs font-medium text-ink/40 hover:text-accent transition-colors">
              ← Back to inquiry form
            </Link>
          </div>
        </div>
      </div>
    );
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
          <div className="flex items-center gap-4">
            <Link href="/" className="text-xs text-ink/40 hover:text-ink/70 transition-colors">
              ← Back to inquiry form
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink/70 hover:border-urgent/30 hover:bg-urgent/5 hover:text-urgent transition-all active:scale-[0.98]"
            >
              Log out
            </button>
          </div>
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
      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${active ? "border-ink bg-ink text-white" : "border-line text-ink/60 hover:border-ink/40"
        }`}
    >
      {label}
    </button>
  );
}
