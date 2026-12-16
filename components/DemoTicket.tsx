"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { RollingNumber } from "./RollingNumber";
import styles from "./DemoTicket.module.css";

const ITEMS = ["Buy oat milk", "Call the plumber", "Book the flights"];
const STEP_MS = 1300;

/**
 * A little looping demo on the sign-in screen: items get punched off one by
 * one, the count rolls down, the ticket gets stamped, and it starts again.
 * With reduced motion it holds still on a half-done frame.
 */
export function DemoTicket() {
  const [punched, setPunched] = useState(1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Steps 0..3 punch items; two extra beats hold the stamped ticket.
    const id = setInterval(() => setPunched((n) => (n >= ITEMS.length + 2 ? 0 : n + 1)), STEP_MS);
    return () => clearInterval(id);
  }, []);

  const done = Math.min(punched, ITEMS.length);
  const open = ITEMS.length - done;

  return (
    <div className={styles.demo} aria-hidden="true">
      <div className={styles.head}>
        <span className={styles.title}>Saturday</span>
        <span className={styles.count}>
          <RollingNumber value={open} /> <small>open</small>
        </span>
      </div>
      <ul>
        {ITEMS.map((text, i) => (
          <li key={text} data-done={i < done || undefined}>
            <span className={styles.hole}>{i < done && <Icon name="check" size={12} />}</span>
            {text}
          </li>
        ))}
      </ul>
      {open === 0 && <span className={styles.stamp}>All done</span>}
    </div>
  );
}
