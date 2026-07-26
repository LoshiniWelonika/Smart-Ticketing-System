const CATEGORY_STYLE: Record<string, string> = {
  Sales: "bg-sales-soft text-sales border-sales/30",
  Support: "bg-support-soft text-support border-support/30",
  General: "bg-general-soft text-general border-general/30",
};

const PRIORITY_STYLE: Record<string, string> = {
  Low: "bg-general-soft text-general border-general/30",
  Normal: "bg-accent-soft text-accent border-accent/30",
  High: "bg-sales-soft text-sales border-sales/30",
  Urgent: "bg-urgent-soft text-urgent border-urgent/30",
};

const STATUS_STYLE: Record<string, string> = {
  Open: "bg-accent-soft text-accent border-accent/30",
  "In Progress": "bg-sales-soft text-sales border-sales/30",
  Resolved: "bg-support-soft text-support border-support/30",
  Closed: "bg-general-soft text-general border-general/30",
};

function Badge({ label, className }: { label: string; className: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${className}`}
    >
      {label}
    </span>
  );
}

export function CategoryBadge({ category }: { category: string }) {
  return <Badge label={category} className={CATEGORY_STYLE[category] ?? CATEGORY_STYLE.General} />;
}

export function PriorityBadge({ priority }: { priority: string }) {
  return <Badge label={priority} className={PRIORITY_STYLE[priority] ?? PRIORITY_STYLE.Normal} />;
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge label={status} className={STATUS_STYLE[status] ?? STATUS_STYLE.Open} />;
}
