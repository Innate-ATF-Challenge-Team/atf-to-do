"use client";

import { useEffect, useRef, useState } from "react";
import { dueLabel, dueState } from "@/lib/dates";
import { deleteItem, editItem, setItemDone, setItemDue, TEXT_MAX, type Item } from "@/lib/db";
import { db } from "@/lib/firebase";
import { Icon } from "./Icon";
import styles from "./ItemRow.module.css";

const PUNCH_MS = 420;

export function ItemRow({
  listId,
  item,
  onError,
  highlighted = false,
}: {
  listId: string;
  item: Item;
  onError: (message: string) => void;
  /** The item the Draw picked: scrolled into view and flashed. */
  highlighted?: boolean;
}) {
  const rowRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (highlighted) rowRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [highlighted]);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item.text);
  const [punching, setPunching] = useState(false);
  const dateInput = useRef<HTMLInputElement>(null);

  function pickDate() {
    const input = dateInput.current;
    if (!input) return;
    // showPicker isn't everywhere; focusing the input is the fallback.
    try {
      input.showPicker();
    } catch {
      input.focus();
    }
  }

  async function run(action: () => Promise<void>) {
    try {
      await action();
    } catch (err) {
      onError(err instanceof Error && !("code" in err) ? err.message : "That change didn't save. Try again.");
    }
  }

  function toggle() {
    if (punching) return;
    if (item.done) return run(() => setItemDone(db, listId, item.id, false));
    // Let the punch play, then save; the row then glides down to "Used".
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPunching(true);
    setTimeout(
      () => run(() => setItemDone(db, listId, item.id, true)).finally(() => setPunching(false)),
      reduce ? 0 : PUNCH_MS,
    );
  }

  function startEdit() {
    setDraft(item.text);
    setEditing(true);
  }

  function save() {
    setEditing(false);
    if (draft.trim() && draft.trim() !== item.text) run(() => editItem(db, listId, item.id, draft));
  }

  const checked = item.done || punching;

  return (
    <li
      ref={rowRef}
      className={styles.row}
      data-highlight={highlighted || undefined}
      data-done={item.done || undefined}
      style={{ viewTransitionName: `item-${item.id}` }}
    >
      <label className={styles.punch} data-punching={punching || undefined}>
        <input
          type="checkbox"
          checked={checked}
          onChange={toggle}
          aria-label={item.done ? `Mark "${item.text}" as not done` : `Mark "${item.text}" as done`}
        />
        <span className={styles.hole} aria-hidden="true">
          <Icon name="check" size={16} />
        </span>
        {punching && <span className={styles.chad} aria-hidden="true" />}
      </label>

      <input
        ref={dateInput}
        type="date"
        className={styles.dateInput}
        value={item.due ?? ""}
        tabIndex={-1}
        aria-label={`Due date for "${item.text}"`}
        onChange={(e) => run(() => setItemDue(db, listId, item.id, e.target.value))}
      />

      {editing ? (
        <input
          className={`field ${styles.edit}`}
          value={draft}
          maxLength={TEXT_MAX}
          autoFocus
          aria-label="Edit item"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={save}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") setEditing(false);
          }}
        />
      ) : (
        <span className={styles.text} onDoubleClick={startEdit}>
          {item.text}
          {item.due && (
            <button
              className={styles.due}
              data-state={item.done ? "done" : dueState(item.due)}
              onClick={pickDate}
              aria-label={`Due ${dueLabel(item.due)}. Change due date`}
            >
              <Icon name="calendar" size={14} />
              {!item.done && dueState(item.due) === "overdue" && "Overdue · "}
              {dueLabel(item.due)}
            </button>
          )}
        </span>
      )}

      {!editing && (
        <span className={styles.actions}>
          {!item.due && !item.done && (
            <button className="icon-button" onClick={pickDate} aria-label={`Add a due date to "${item.text}"`}>
              <Icon name="calendar" size={18} />
            </button>
          )}
          <button className="icon-button" onClick={startEdit} aria-label={`Edit "${item.text}"`}>
            <Icon name="pencil" size={18} />
          </button>
          <button
            className="icon-button danger"
            onClick={() => run(() => deleteItem(db, listId, item.id))}
            aria-label={`Delete "${item.text}"`}
          >
            <Icon name="trash" size={18} />
          </button>
        </span>
      )}
    </li>
  );
}
