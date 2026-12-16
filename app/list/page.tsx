"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useItems, useList } from "@/components/hooks";
import { Icon } from "@/components/Icon";
import { ItemRow } from "@/components/ItemRow";
import { Loading } from "@/components/Loading";
import { RollingNumber } from "@/components/RollingNumber";
import { TopBar } from "@/components/TopBar";
import { Stamp } from "@/components/Stamp";
import { useFocusShortcut } from "@/components/useShortcut";
import { dueLabel, todayISO } from "@/lib/dates";
import { addItem, deleteList, tearOffItems, NAME_MAX, renameList, setListInk, TEXT_MAX, type List } from "@/lib/db";
import { db } from "@/lib/firebase";
import { INKS, inkFor, serialFor, type Ink } from "@/lib/ticket";
import styles from "./page.module.css";

type Filter = "all" | "open" | "done";
const FILTERS: [Filter, string, (open: number, done: number) => number][] = [
  ["all", "All", (o, d) => o + d],
  ["open", "Open", (o) => o],
  ["done", "Done", (_, d) => d],
];

// Lists being deleted from this tab: shown as loading, not "not found",
// while the delete finishes and we navigate away.
const deleting = new Set<string>();

// useSearchParams needs a Suspense boundary in a static export.
export default function ListPage() {
  return (
    <>
      <TopBar />
      <Suspense fallback={<Loading />}>
        <ListFromUrl />
      </Suspense>
    </>
  );
}

function ListFromUrl() {
  const params = useSearchParams();
  const id = params.get("id");
  const highlight = params.get("item") ?? undefined;
  const list = useList(id ?? "missing");

  if (id && deleting.has(id)) return <Loading />;
  if (!id || list.data === null) {
    return (
      <main className={styles.main}>
        <div className={styles.missing}>
          <h1>List not found</h1>
          <p>It may have been deleted, or it belongs to someone else.</p>
          <Link className="button" href="/">
            Back to your lists
          </Link>
        </div>
      </main>
    );
  }
  if (list.data === undefined) return <Loading />;
  return <ListView list={list.data} highlight={highlight} />;
}

function ListView({ list, highlight }: { list: List; highlight?: string }) {
  const router = useRouter();
  const items = useItems(list.id);
  const [text, setText] = useState("");
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(list.name);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [due, setDue] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [tearing, setTearing] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useFocusShortcut(input);

  const open = items.data?.filter((i) => !i.done) ?? [];
  // Torn-off items live on in the stub box, not on the list.
  const used = items.data?.filter((i) => i.done && !i.archived) ?? [];
  const total = open.length + used.length;
  const showOpen = filter !== "done";
  const showUsed = filter !== "open";

  function fail(err: unknown, fallback: string) {
    setError(err instanceof Error && !("code" in err) ? err.message : fallback);
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await addItem(db, list.id, text, due);
      setText("");
      setDue("");
    } catch (err) {
      fail(err, "Couldn't add that item. Try again.");
    }
  }

  async function rename(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await renameList(db, list.id, name);
      setRenaming(false);
    } catch (err) {
      fail(err, "Couldn't rename the list. Try again.");
    }
  }

  async function recolour(ink: Ink) {
    try {
      await setListInk(db, list.id, ink);
    } catch (err) {
      fail(err, "Couldn't change the colour. Try again.");
    }
  }

  async function tearOff() {
    setTearing(false);
    try {
      await tearOffItems(db, list.id, used.map((i) => i.id));
    } catch (err) {
      fail(err, "Couldn't tear off the done items. Try again.");
    }
  }

  async function remove() {
    setConfirming(false);
    deleting.add(list.id);
    try {
      await deleteList(db, list.id);
      router.replace("/");
    } catch (err) {
      deleting.delete(list.id);
      fail(err, "Couldn't delete the list. Try again.");
    }
  }

  return (
    <main className={styles.main} data-ink={inkFor(list)}>
      <Link href="/" className={styles.back}>
        <Icon name="back" size={18} />
        All lists
      </Link>

      <header className={styles.ticket} style={{ viewTransitionName: `list-${list.id}` }}>
        <div className={styles.ticketBody}>
          {items.data && total > 0 && open.length === 0 && <Stamp>All done</Stamp>}
          <span className={styles.serial}>№ {serialFor(list.id)}</span>
          {renaming ? (
            <form className={styles.renameForm} onSubmit={rename}>
              <label htmlFor="rename" className="visually-hidden">
                List name
              </label>
              <input
                id="rename"
                className={styles.renameInput}
                value={name}
                maxLength={NAME_MAX}
                autoFocus
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setRenaming(false)}
              />
              <button className="button" type="submit">
                Save
              </button>
              <button className="button ghost" type="button" onClick={() => setRenaming(false)}>
                Cancel
              </button>
            </form>
          ) : (
            <h1 className={styles.title}>{list.name}</h1>
          )}
          {!renaming && (
            <div className={styles.listActions}>
              <button
                className={styles.ticketButton}
                onClick={() => {
                  setName(list.name);
                  setRenaming(true);
                }}
              >
                <Icon name="pencil" size={16} />
                Rename
              </button>
              <button className={styles.ticketButton} onClick={() => setConfirming(true)}>
                <Icon name="trash" size={16} />
                Delete
              </button>
              <span className={styles.swatches} role="group" aria-label="Ticket colour">
                {INKS.map((ink) => (
                  <button
                    key={ink}
                    className={styles.swatch}
                    data-swatch={ink}
                    aria-label={`${ink[0].toUpperCase()}${ink.slice(1)} ticket`}
                    aria-pressed={inkFor(list) === ink}
                    onClick={() => recolour(ink)}
                  />
                ))}
              </span>
            </div>
          )}
        </div>
        <div className={styles.ticketStub}>
          <span className={styles.count}>
            <RollingNumber value={open.length} />
          </span>
          <span className={styles.countLabel}>open</span>
        </div>
      </header>

      <form className={styles.addItem} onSubmit={add}>
        <label htmlFor="new-item" className="visually-hidden">
          New item
        </label>
        <input
          ref={input}
          id="new-item"
          className="field"
          placeholder="Add an item and press Enter"
          maxLength={TEXT_MAX}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <label className={styles.dueField} data-set={due ? true : undefined}>
          <Icon name="calendar" size={18} />
          <span>{due ? dueLabel(due) : "Due"}</span>
          <input
            type="date"
            min={todayISO()}
            value={due}
            onChange={(e) => setDue(e.target.value)}
            aria-label="Due date (optional)"
          />
        </label>
        <button className="button" type="submit" disabled={!text.trim()}>
          <Icon name="plus" size={18} />
          Add
        </button>
      </form>

      {(error || items.error) && (
        <p className="alert" role="alert">
          {error ?? items.error}
        </p>
      )}

      {total > 0 && (
        <div className={styles.toolbar}>
          <div className={styles.filters} role="group" aria-label="Show">
            {FILTERS.map(([value, label, count]) => (
              <button
                key={value}
                className={styles.filter}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {label}
                <span>{count(open.length, used.length)}</span>
              </button>
            ))}
          </div>
          {used.length > 0 && (
            <button className="button ghost" onClick={() => setTearing(true)}>
              <Icon name="tear" size={18} />
              Tear off done
            </button>
          )}
        </div>
      )}

      {items.data === undefined && !items.error ? (
        <Loading />
      ) : (
        <>
          {showOpen &&
            (open.length > 0 ? (
              <ul className={styles.items}>
                {open.map((item) => (
                  <ItemRow key={item.id} listId={list.id} item={item} onError={setError} highlighted={item.id === highlight} />
                ))}
              </ul>
            ) : (
              <p className={styles.allDone}>
                {used.length > 0 ? "Everything's punched. Nice." : "Nothing here yet. Add your first item above."}
              </p>
            ))}

          {showUsed && used.length > 0 && (
            <section className={styles.used} aria-labelledby="used-title">
              <h2 id="used-title">
                Done <span>{used.length}</span>
              </h2>
              <ul className={styles.items}>
                {used.map((item) => (
                  <ItemRow key={item.id} listId={list.id} item={item} onError={setError} highlighted={item.id === highlight} />
                ))}
              </ul>
            </section>
          )}
          {filter === "done" && used.length === 0 && <p className={styles.allDone}>Nothing done yet.</p>}
        </>
      )}

      <ConfirmDialog
        open={tearing}
        title="Tear off done items?"
        body={`The ${used.length} done ${used.length === 1 ? "item leaves" : "items leave"} this list and ${used.length === 1 ? "its stub goes" : "their stubs go"} into your stub box, so you can still look back on ${used.length === 1 ? "it" : "them"}.`}
        confirmLabel="Tear off"
        tone="calm"
        onConfirm={tearOff}
        onCancel={() => setTearing(false)}
      />

      <ConfirmDialog
        open={confirming}
        title={`Delete "${list.name}"?`}
        body={`This deletes the list and all ${items.data?.length ?? 0} of its items, on every device. It can't be undone.`}
        confirmLabel="Delete list"
        onConfirm={remove}
        onCancel={() => setConfirming(false)}
      />
    </main>
  );
}
