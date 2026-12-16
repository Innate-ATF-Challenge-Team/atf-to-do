// Every list is drawn as a raffle ticket. Its colour is stored on the list
// (lists made before colours were stored fall back to one derived from the
// id); its serial number is always derived from the id.

export const INKS = ["tangerine", "cyan", "rose", "lime", "violet"] as const;
export type Ink = (typeof INKS)[number];

function hash(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function inkFor(list: { id: string; ink?: Ink }): Ink {
  return list.ink && INKS.includes(list.ink) ? list.ink : INKS[hash(list.id) % INKS.length];
}

/** New lists take the next ink in turn, so neighbouring tickets differ. */
export function nextInk(existing: number): Ink {
  return INKS[existing % INKS.length];
}

/** A five-digit ticket number, e.g. "04821". Decorative, not an identifier. */
export function serialFor(listId: string): string {
  return String(hash(listId) % 100000).padStart(5, "0");
}
