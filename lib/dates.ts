// Due dates are plain calendar dates ("YYYY-MM-DD") in the user's local time,
// so "today" and "overdue" mean the same thing wherever they open the app.

export function todayISO(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return todayISO(new Date(y, m - 1, d + days));
}

export type DueState = "overdue" | "today" | "soon" | "later";

export function dueState(due: string, today = todayISO()): DueState {
  if (due < today) return "overdue";
  if (due === today) return "today";
  if (due <= addDays(today, 2)) return "soon";
  return "later";
}

/** "Today", "Tomorrow", "Yesterday", or a short date like "Fri 19 Dec". */
export function dueLabel(due: string, today = todayISO()): string {
  if (due === today) return "Today";
  if (due === addDays(today, 1)) return "Tomorrow";
  if (due === addDays(today, -1)) return "Yesterday";
  const [y, m, d] = due.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const sameYear = y === new Date().getFullYear();
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}
