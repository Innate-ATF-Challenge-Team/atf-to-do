"use client";

import { useRef, useState } from "react";
import { useUser } from "@/components/AuthProvider";
import { statsFor, useAllItems, useLists } from "@/components/hooks";
import { Icon } from "@/components/Icon";
import { Loading } from "@/components/Loading";
import { RollingNumber } from "@/components/RollingNumber";
import { TheDraw } from "@/components/TheDraw";
import { Ticket } from "@/components/Ticket";
import { TopBar } from "@/components/TopBar";
import { useFocusShortcut } from "@/components/useShortcut";
import { todayISO } from "@/lib/dates";
import { createList, NAME_MAX } from "@/lib/db";
import type { Entry } from "@/lib/draw";
import { db } from "@/lib/firebase";
import { nextInk } from "@/lib/ticket";
import styles from "./page.module.css";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Up late";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export default function ListsPage() {
  const user = useUser();
  const lists = useLists(user.uid);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const items = useAllItems(lists.data);
  const input = useRef<HTMLInputElement>(null);
  useFocusShortcut(input);

  // Everything below only counts lists that still exist and have loaded.
  const loaded = (lists.data ?? []).filter((l) => items[l.id]);
  const allLoaded = !!lists.data && loaded.length === lists.data.length;
  const stats = Object.fromEntries(loaded.map((l) => [l.id, statsFor(items[l.id])]));
  const open = loaded.reduce((n, l) => n + stats[l.id].open, 0);
  const overdue = loaded.reduce((n, l) => n + stats[l.id].overdue, 0);
  const today = todayISO();
  const punchedToday = loaded
    .flatMap((l) => items[l.id])
    .filter((i) => i.done && i.doneAt && todayISO(i.doneAt.toDate()) === today).length;
  const drawable: Entry[] = loaded.flatMap((list) => items[list.id].filter((i) => !i.done).map((item) => ({ item, list })));

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await createList(db, user.uid, name, nextInk(lists.data?.length ?? 0));
      setName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't create the list. Try again.");
    }
  }

  return (
    <>
      <TopBar />
      <main className={styles.main}>
        <section className={styles.hero}>
          <p className={styles.greeting}>{greeting()}.</p>
          <h1>
            {lists.data?.length === 0 ? (
              "Let's make a list"
            ) : (
              <>
                <span className={styles.big}>{allLoaded ? <RollingNumber value={open} /> : "–"}</span>{" "}
                {open === 1 ? "thing" : "things"} to do
              </>
            )}
          </h1>
          {allLoaded && lists.data!.length > 0 && (
            <p className={styles.summary}>
              Across {lists.data!.length} {lists.data!.length === 1 ? "list" : "lists"}
              {overdue > 0 && (
                <>
                  {" · "}
                  <span className={styles.overdue}>{overdue} overdue</span>
                </>
              )}
              {open === 0 && " · all caught up"}
              {punchedToday > 0 && ` · ${punchedToday} punched today`}
            </p>
          )}
        </section>

        {allLoaded && lists.data!.length > 0 && <TheDraw entries={drawable} />}

        <form className={styles.newList} onSubmit={add}>
          <label htmlFor="new-list" className="visually-hidden">
            New list name
          </label>
          <input
            ref={input}
            id="new-list"
            className="field"
            placeholder="Name a new list, like Groceries"
            maxLength={NAME_MAX}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button className="button" type="submit" disabled={!name.trim()}>
            <Icon name="plus" size={18} />
            New list
          </button>
          <kbd className={styles.kbd} title="Press N to start a new list">
            N
          </kbd>
        </form>
        {(error || lists.error) && (
          <p className="alert" role="alert">
            {error ?? lists.error}
          </p>
        )}

        {lists.data === undefined && !lists.error ? (
          <Loading />
        ) : lists.data?.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyTicket} aria-hidden="true">
              №&nbsp;00001
            </span>
            <h2>No lists yet</h2>
            <p>Create your first one above. Each list gets its own ticket.</p>
          </div>
        ) : (
          <ul className={styles.grid}>
            {lists.data?.map((list) => (
              <li key={list.id}>
                <Ticket list={list} stats={stats[list.id]} />
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
