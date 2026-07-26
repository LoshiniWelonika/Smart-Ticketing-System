"use client";

import { useState } from "react";
import { submitTicket, Ticket } from "@/lib/api";
import { CategoryBadge } from "@/components/Badges";
import ConfidenceMeter from "@/components/ConfidenceMeter";

type FieldErrors = Record<string, string>;

export default function TicketForm() {
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Ticket | null>(null);
  const [failMessage, setFailMessage] = useState<string | null>(null);

  function update(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setFailMessage(null);
    setSubmitting(true);
    try {
      const ticket = await submitTicket({
        name: form.name,
        email: form.email,
        company: form.company || undefined,
        message: form.message,
      });
      setResult(ticket);
    } catch (err: any) {
      try {
        const parsed = JSON.parse(err.message);
        setErrors(parsed);
      } catch {
        setFailMessage("Something went wrong sending your inquiry. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 shadow-card">
        <p className="font-mono text-xs uppercase tracking-wide text-accent">Received</p>
        <h2 className="mt-2 font-display text-2xl font-medium text-ink">
          Thanks, {result.name.split(" ")[0]} — your inquiry is in.
        </h2>
        <p className="mt-1 text-sm text-ink/60">
          Reference <span className="font-mono text-ink">{result.ref}</span>. We'll follow up at{" "}
          {result.email}.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl bg-paper p-4">
          <span className="text-xs text-ink/50">AI routed this to</span>
          <CategoryBadge category={result.category} />
          <span className="text-ink/20">·</span>
          <ConfidenceMeter confidence={result.ai_confidence} category={result.category} />
        </div>

        <button
          onClick={() => {
            setResult(null);
            setForm({ name: "", email: "", company: "", message: "" });
          }}
          className="mt-6 text-sm font-medium text-accent hover:underline"
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-line bg-surface p-8 shadow-card">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" error={errors.name}>
          <input
            className="input"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="Priya Fernando"
          />
        </Field>
        <Field label="Email" error={errors.email}>
          <input
            className="input"
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="priya@company.com"
          />
        </Field>
      </div>

      <div className="mt-5">
        <Field label="Company (optional)">
          <input
            className="input"
            value={form.company}
            onChange={(e) => update("company", e.target.value)}
            placeholder="BrightCo"
          />
        </Field>
      </div>

      <div className="mt-5">
        <Field label="What can we help with?" error={errors.message}>
          <textarea
            className="input min-h-[140px] resize-y"
            value={form.message}
            onChange={(e) => update("message", e.target.value)}
            placeholder="Tell us what's going on — a question about pricing, an issue you've hit, anything at all."
          />
        </Field>
      </div>

      {failMessage && <p className="mt-4 text-sm text-urgent">{failMessage}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="mt-7 inline-flex items-center justify-center rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-white transition hover:bg-ink/90 disabled:opacity-50"
      >
        {submitting ? "Sending…" : "Send inquiry"}
      </button>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink/80">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-urgent">{error}</span>}
    </label>
  );
}
