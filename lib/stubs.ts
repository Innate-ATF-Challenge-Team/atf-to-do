import type { Item, List } from "./db";
import { todayISO } from "./dates";

export type Stub = { item: Item; list: List; day: string | null };

/** Every done item across all lists, newest first. Items done before doneAt existed have day null. */
export function collectStubs(lists: List[], items: Record<string, Item[]>): Stub[] {
  return lists
    .flatMap((list) =>
      (items[list.id] ?? [])
        .filter((i) => i.done)
        .map((item) => ({ item, list, day: item.doneAt ? todayISO(item.doneAt.toDate()) : null })),
    )
    .sort((a, b) => (b.item.doneAt?.toMillis() ?? 0) - (a.item.doneAt?.toMillis() ?? 0));
}

export function countByDay(stubs: Stub[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const s of stubs) if (s.day) counts.set(s.day, (counts.get(s.day) ?? 0) + 1);
  return counts;
}

function shift(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return todayISO(new Date(y, m - 1, d + days));
}

/** The last `weeks` whole weeks as rows of Monday→Sunday days, ending with this week. */
export function calendarWeeks(weeks: number, today = todayISO()): string[][] {
  const [y, m, d] = today.split("-").map(Number);
  const mondayOffset = (new Date(y, m - 1, d).getDay() + 6) % 7;
  const start = shift(today, -mondayOffset - (weeks - 1) * 7);
  return Array.from({ length: weeks }, (_, w) => Array.from({ length: 7 }, (_, i) => shift(start, w * 7 + i)));
}

/** Days in a row, up to today, with at least one punch. Today not punched yet doesn't break it. */
export function streak(counts: Map<string, number>, today = todayISO()): number {
  let day = counts.has(today) ? today : shift(today, -1);
  let n = 0;
  while (counts.has(day)) {
    n++;
    day = shift(day, -1);
  }
  return n;
}
