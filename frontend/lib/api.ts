const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type Ticket = {
  id: number;
  ref: string;
  name: string;
  email: string;
  company: string | null;
  message: string;
  category: "Sales" | "Support" | "General";
  priority: "Low" | "Normal" | "High" | "Urgent";
  ai_confidence: number;
  ai_summary: string | null;
  suggested_response: string | null;
  status: "Open" | "In Progress" | "Resolved" | "Closed";
  created_at: string;
  updated_at: string;
};

export type Stats = {
  total: number;
  by_category: Record<string, number>;
  by_status: Record<string, number>;
  by_priority: Record<string, number>;
  avg_ai_confidence: number;
};

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.errors ? JSON.stringify(body.errors) : `Request failed (${res.status})`);
  }
  return res.json();
}

export async function submitTicket(payload: {
  name: string;
  email: string;
  company?: string;
  message: string;
}): Promise<Ticket> {
  const res = await fetch(`${API_BASE}/api/tickets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handle<Ticket>(res);
}

export async function fetchTickets(filters?: {
  category?: string;
  status?: string;
  priority?: string;
  q?: string;
}): Promise<Ticket[]> {
  const params = new URLSearchParams();
  if (filters?.category) params.set("category", filters.category);
  if (filters?.status) params.set("status", filters.status);
  if (filters?.priority) params.set("priority", filters.priority);
  if (filters?.q) params.set("q", filters.q);

  const res = await fetch(`${API_BASE}/api/tickets?${params.toString()}`, {
    cache: "no-store",
  });
  return handle<Ticket[]>(res);
}

export async function updateTicket(
  id: number,
  patch: Partial<Pick<Ticket, "status" | "category" | "priority" | "suggested_response">>
): Promise<Ticket> {
  const res = await fetch(`${API_BASE}/api/tickets/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  return handle<Ticket>(res);
}

export async function fetchStats(): Promise<Stats> {
  const res = await fetch(`${API_BASE}/api/stats`, { cache: "no-store" });
  return handle<Stats>(res);
}
