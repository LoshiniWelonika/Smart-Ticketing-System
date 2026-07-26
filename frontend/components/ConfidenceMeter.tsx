const CATEGORY_COLOR: Record<string, string> = {
  Sales: "#C9852B",
  Support: "#2FA37D",
  General: "#6B7280",
};

export default function ConfidenceMeter({
  confidence,
  category,
}: {
  confidence: number;
  category: string;
}) {
  const pct = Math.round(confidence * 100);
  const color = CATEGORY_COLOR[category] ?? "#6B7280";

  return (
    <div className="flex items-center gap-2" title={`AI confidence: ${pct}%`}>
      <div className="relative h-1.5 w-16 overflow-hidden rounded-full bg-line">
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="font-mono text-[11px] tabular-nums text-ink/60">{pct}%</span>
    </div>
  );
}
