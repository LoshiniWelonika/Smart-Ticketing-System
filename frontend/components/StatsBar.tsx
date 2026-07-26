import { Stats } from "@/lib/api";

export default function StatsBar({ stats }: { stats: Stats }) {
  const items = [
    { label: "Total tickets", value: stats.total },
    { label: "Open", value: stats.by_status["Open"] ?? 0 },
    { label: "Urgent", value: stats.by_priority["Urgent"] ?? 0 },
    { label: "Avg. AI confidence", value: `${Math.round(stats.avg_ai_confidence * 100)}%` },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl border border-line bg-surface px-4 py-3 shadow-card">
          <p className="text-[11px] uppercase tracking-wide text-ink/45">{item.label}</p>
          <p className="mt-1 font-display text-2xl font-medium text-ink">{item.value}</p>
        </div>
      ))}
    </div>
  );
}
