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

/** Live counts for one list's ticket on the overview. */
export function useListStats(listId: string): ListStats | undefined {
  const [stats, setStats] = useState<ListStats>();
  useEffect(
    () =>
      onSnapshot(
        itemsQuery(db, listId),
        (snap) => {
          const today = todayISO();
          let open = 0, done = 0, overdue = 0;
          for (const d of snap.docs) {
            const item = d.data() as Item;
            if (item.done) done++;
            else {
              open++;
              if (item.due && item.due < today) overdue++;
            }
          }
          setStats({ open, done, overdue });
        },
        // Fails briefly when the list is deleted; the list itself disappears next.
        () => {},
      ),
    [listId],
  );
  return stats;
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
