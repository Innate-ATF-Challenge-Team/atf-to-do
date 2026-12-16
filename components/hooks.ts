"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { itemsQuery, listsQuery, sortItems, type Item, type List } from "@/lib/db";
import { todayISO } from "@/lib/dates";
import { db } from "@/lib/firebase";

/** Live data from Firestore: undefined while loading, then the latest value. */
type Live<T> = { data: T | undefined; error: string | null };

const LOAD_ERROR = "Couldn't load your data. Check your connection and refresh.";

/**
 * Applies a snapshot inside a view transition when the browser supports it,
 * so rows glide to their new place, whether the change came from this tab or
 * another device.
 */
function animated(update: () => void) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduce) return update();
  document.startViewTransition(() => flushSync(update));
}

export function useLists(uid: string): Live<List[]> {
  const [state, setState] = useState<Live<List[]>>({ data: undefined, error: null });
  useEffect(
    () =>
      onSnapshot(
        listsQuery(db, uid),
        (snap) => {
          const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as List);
          animated(() => setState({ data, error: null }));
        },
        () => setState((s) => ({ ...s, error: LOAD_ERROR })),
      ),
    [uid],
  );
  return state;
}

export type ListStats = { open: number; done: number; overdue: number };

/** Counts for a list's ticket. Torn-off items no longer count towards it. */
export function statsFor(items: Item[], today = todayISO()): ListStats {
  let open = 0, done = 0, overdue = 0;
  for (const item of items) {
    if (item.archived) continue;
    if (item.done) done++;
    else {
      open++;
      if (item.due && item.due < today) overdue++;
    }
  }
  return { open, done, overdue };
}

/**
 * Every item of every list, live, keyed by list id. Drives the overview
 * tickets, the Draw and the stub box. One listener per list; a list's entry
 * is missing until its first snapshot arrives.
 */
export function useAllItems(lists: List[] | undefined): Record<string, Item[]> {
  const [items, setItems] = useState<Record<string, Item[]>>({});
  const ids = lists?.map((l) => l.id).join(",") ?? "";
  useEffect(() => {
    if (!ids) return;
    const unsubscribes = ids.split(",").map((id) =>
      onSnapshot(
        itemsQuery(db, id),
        (snap) => setItems((all) => ({ ...all, [id]: snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Item) })),
        // Fails briefly when a list is deleted; the list itself disappears next.
        () => {},
      ),
    );
    return () => unsubscribes.forEach((u) => u());
  }, [ids]);
  return items;
}

/** One list. `data` is null when it doesn't exist or isn't yours. */
export function useList(listId: string): Live<List | null> {
  const [state, setState] = useState<Live<List | null>>({ data: undefined, error: null });
  useEffect(
    () =>
      onSnapshot(
        doc(db, "lists", listId),
        (snap) => setState({ data: snap.exists() ? ({ id: snap.id, ...snap.data() } as List) : null, error: null }),
        // The rules deny reading a list that isn't yours, so treat it as missing.
        () => setState({ data: null, error: null }),
      ),
    [listId],
  );
  return state;
}

export function useItems(listId: string): Live<Item[]> {
  const [state, setState] = useState<Live<Item[]>>({ data: undefined, error: null });
  useEffect(
    () =>
      onSnapshot(
        itemsQuery(db, listId),
        (snap) => {
          const data = sortItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Item));
          animated(() => setState({ data, error: null }));
        },
        () => setState((s) => ({ ...s, error: LOAD_ERROR })),
      ),
    [listId],
  );
  return state;
}
