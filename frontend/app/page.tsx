import TicketForm from "@/components/TicketForm";
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-paper">
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-16">
        <div className="mb-10">
          <span className="font-mono text-xs uppercase tracking-widest text-accent">
            Inquiry Desk
          </span>
          <h1 className="mt-3 font-display text-3xl font-medium leading-tight text-ink sm:text-4xl">
            Tell us what's going on.
            <br />
            <span className="text-ink/50">AI routes it, we handle it.</span>
          </h1>
          <p className="mt-3 max-w-lg text-sm text-ink/60">
            Every message is read and triaged automatically — sales, support, or general —
            so it lands with the right person fast.
          </p>
        </div>

        <TicketForm />

        <div className="mt-8 text-center">
          <Link href="/admin" className="text-xs text-ink/40 hover:text-ink/70">
            Team member? Open the admin dashboard →
          </Link>
        </div>
      </div>
    </main>
  );
}
