import type { Item, List } from "./db";
import { dueState } from "./dates";

export type Entry = { item: Item; list: List };

/**
 * How many tickets an open item gets in the drum: overdue and due-today work
 * is three times as likely to be drawn, due-soon twice. Everything else once.
 */
export function weight(item: Item): number {
  if (!item.due) return 1;
  const state = dueState(item.due);
  return state === "overdue" || state === "today" ? 3 : state === "soon" ? 2 : 1;
}

/** Draws one entry, weighted. `skip` avoids drawing the same one twice in a row. */
export function draw(entries: Entry[], skip?: string): Entry | undefined {
  const pool = entries.length > 1 && skip ? entries.filter((e) => e.item.id !== skip) : entries;
  const total = pool.reduce((n, e) => n + weight(e.item), 0);
  let r = Math.random() * total;
  for (const e of pool) {
    r -= weight(e.item);
    if (r < 0) return e;
  }
  return pool[pool.length - 1];
}
