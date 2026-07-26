"use client";

import { useState } from "react";
import { Ticket, updateTicket } from "@/lib/api";
import { CategoryBadge, PriorityBadge, StatusBadge } from "@/components/Badges";
import ConfidenceMeter from "@/components/ConfidenceMeter";

const STATUSES = ["Open", "In Progress", "Resolved", "Closed"];

export default function TicketRow({
  ticket,
  onChange,
}: {
  ticket: Ticket;
  onChange: (t: Ticket) => void;
}) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [response, setResponse] = useState(ticket.suggested_response ?? "");

  async function setStatus(status: string) {
    setSaving(true);
    try {
      const updated = await updateTicket(ticket.id, { status: status as Ticket["status"] });
      onChange(updated);
    } finally {
      setSaving(false);
    }
  }

  async function saveResponse() {
    setSaving(true);
    try {
      const updated = await updateTicket(ticket.id, { suggested_response: response });
      onChange(updated);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-line bg-surface shadow-card">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-4 px-4 py-3 text-left"
      >
        <span className="font-mono text-xs text-ink/40">{ticket.ref}</span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{ticket.name}</span>
        <span className="hidden max-w-xs flex-1 truncate text-sm text-ink/50 sm:block">
          {ticket.ai_summary || ticket.message}
        </span>
        <CategoryBadge category={ticket.category} />
        <PriorityBadge priority={ticket.priority} />
        <StatusBadge status={ticket.status} />
        <ConfidenceMeter confidence={ticket.ai_confidence} category={ticket.category} />
        <span className="text-ink/30">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="border-t border-line px-4 py-4">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-ink/45">From</p>
              <p className="mt-1 text-sm text-ink">
                {ticket.name} · {ticket.email}
                {ticket.company ? ` · ${ticket.company}` : ""}
              </p>

              <p className="mt-4 text-[11px] uppercase tracking-wide text-ink/45">Message</p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-ink/80">{ticket.message}</p>

              <p className="mt-4 text-[11px] uppercase tracking-wide text-ink/45">Status</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatus(s)}
                    disabled={saving || s === ticket.status}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                      s === ticket.status
                        ? "border-ink bg-ink text-white"
                        : "border-line text-ink/60 hover:border-ink/40"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-wide text-ink/45">AI suggested reply</p>
              <textarea
                className="input mt-1.5 min-h-[140px] resize-y"
                value={response}
                onChange={(e) => setResponse(e.target.value)}
              />
              <button
                onClick={saveResponse}
                disabled={saving}
                className="mt-2 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-accent/90 disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save reply"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
