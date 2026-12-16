"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { List } from "@/lib/db";
import { inkFor, serialFor } from "@/lib/ticket";
import { useListStats, type ListStats } from "./hooks";
import { PunchStrip } from "./PunchStrip";
import { RollingNumber } from "./RollingNumber";
import { Stamp } from "./Stamp";
import styles from "./Ticket.module.css";

/** One list on the overview, drawn as a raffle ticket with live counts. */
export function Ticket({ list, onStats }: { list: List; onStats: (id: string, stats: ListStats) => void }) {
  const stats = useListStats(list.id);
  useEffect(() => {
    if (stats) onStats(list.id, stats);
  }, [stats, list.id, onStats]);

  const total = stats ? stats.open + stats.done : 0;
  const finished = !!stats && total > 0 && stats.open === 0;

  return (
    <Link
      href={`/list?id=${list.id}`}
      className={styles.ticket}
      data-ink={inkFor(list)}
      style={{ viewTransitionName: `list-${list.id}` }}
    >
      <span className={styles.body}>
        <span className={styles.top}>
          <span className={styles.serial}>№ {serialFor(list.id)}</span>
          {!!stats?.overdue && <span className={styles.overdue}>{stats.overdue} overdue</span>}
        </span>
        <span className={styles.name}>{list.name}</span>
        <span className={styles.progress}>
          <PunchStrip done={stats?.done ?? 0} total={total} />
          <span className={styles.tally}>{total === 0 ? "Empty" : `${stats?.done} of ${total} done`}</span>
        </span>
        {finished && <Stamp>All done</Stamp>}
      </span>
      <span className={styles.stub}>
        <span className={styles.count}>{stats === undefined ? "–" : <RollingNumber value={stats.open} />}</span>
        <span className={styles.countLabel}>open</span>
      </span>
    </Link>
  );
}
