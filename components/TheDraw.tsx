"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { dueLabel, dueState } from "@/lib/dates";
import { draw, type Entry } from "@/lib/draw";
import { INKS, inkFor, serialFor } from "@/lib/ticket";
import { Icon } from "./Icon";
import styles from "./TheDraw.module.css";

const SPIN_MS = 1700;

/**
 * "Can't decide? Draw a ticket." A raffle drum tumbles and draws one open item
 * from all your lists, weighted towards what's overdue or due soon.
 */
export function TheDraw({ entries }: { entries: Entry[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [drawn, setDrawn] = useState<Entry>();
  const [spinning, setSpinning] = useState(false);

  function spin(skip?: string) {
    setDrawn(undefined);
    setSpinning(true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => {
      setDrawn(draw(entries, skip));
      setSpinning(false);
    }, reduce ? 150 : SPIN_MS);
  }

  function open() {
    dialog.current?.showModal();
    spin();
  }

  // If the drawn item is finished elsewhere while the dialog is open, drop it.
  useEffect(() => {
    if (drawn && !entries.some((e) => e.item.id === drawn.item.id)) setDrawn(undefined);
  }, [entries, drawn]);

  const tickets = entries.length;

  return (
    <>
      <button className={styles.trigger} onClick={open} disabled={tickets === 0}>
        <span className={styles.triggerDrum} aria-hidden="true">
          <Icon name="drum" size={22} />
        </span>
        <span>
          <strong>Draw a ticket</strong>
          <small>{tickets === 0 ? "Nothing open to draw" : "Can't decide? Let the drum pick."}</small>
        </span>
      </button>

      <dialog ref={dialog} className={styles.dialog} aria-labelledby="draw-title" onClose={() => setDrawn(undefined)}>
        <h2 id="draw-title" className="visually-hidden">
          The draw
        </h2>
        <button className={`icon-button ${styles.close}`} onClick={() => dialog.current?.close()} aria-label="Close">
          <Icon name="close" />
        </button>

        <div className={styles.stage}>
          <div className={styles.drum} data-spinning={spinning || undefined} aria-hidden="true">
            <div className={styles.tumble}>
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className={styles.mini} data-ink={INKS[i % INKS.length]} style={{ "--i": i } as React.CSSProperties} />
              ))}
            </div>
            <span className={styles.hub} />
          </div>

          {drawn ? (
            <div className={styles.winner} data-ink={inkFor(drawn.list)} role="status">
              <span className={styles.winnerTop}>
                <span>№ {serialFor(drawn.item.id)}</span>
                <span>{drawn.list.name}</span>
              </span>
              <strong className={styles.winnerText}>{drawn.item.text}</strong>
              {drawn.item.due && (
                <span className={styles.winnerDue} data-state={dueState(drawn.item.due)}>
                  <Icon name="calendar" size={14} />
                  {dueState(drawn.item.due) === "overdue" ? "Overdue · " : "Due "}
                  {dueLabel(drawn.item.due)}
                </span>
              )}
            </div>
          ) : (
            <p className={styles.status} role="status">
              {spinning ? `Spinning ${tickets} ${tickets === 1 ? "ticket" : "tickets"}…` : "Nothing left to draw."}
            </p>
          )}
        </div>

        <div className={styles.actions}>
          {drawn && (
            <Link
              className="button"
              href={`/list?id=${drawn.list.id}&item=${drawn.item.id}`}
              onClick={() => dialog.current?.close()}
            >
              Do this one
            </Link>
          )}
          <button className="button ghost" onClick={() => spin(drawn?.item.id)} disabled={spinning || tickets === 0}>
            <Icon name="drum" size={18} />
            Draw again
          </button>
        </div>
        <p className={styles.fine}>Overdue and due-today tasks get three tickets in the drum.</p>
      </dialog>
    </>
  );
}
