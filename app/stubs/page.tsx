"use client";

import Link from "next/link";
import { useState } from "react";
import { useUser } from "@/components/AuthProvider";
import { useAllItems, useLists } from "@/components/hooks";
import { Icon } from "@/components/Icon";
import { Loading } from "@/components/Loading";
import { RollingNumber } from "@/components/RollingNumber";
import { TopBar } from "@/components/TopBar";
import { dueLabel, todayISO } from "@/lib/dates";
import { calendarWeeks, collectStubs, countByDay, streak, type Stub } from "@/lib/stubs";
import { inkFor } from "@/lib/ticket";
import styles from "./page.module.css";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
/** Day groups shown before "Show older days". */
const RECENT_DAYS = 7;

/** The stub box: everything you've punched, and when. */
export default function StubsPage() {
  const user = useUser();
  const [showAll, setShowAll] = useState(false);
  const lists = useLists(user.uid);
  const items = useAllItems(lists.data);
  const loaded = !!lists.data && lists.data.every((l) => items[l.id]);

  if (lists.error) return <p className="alert">{lists.error}</p>;
  if (!loaded) return <Loading />;

  const stubs = collectStubs(lists.data!, items);
  const counts = countByDay(stubs);
  const today = todayISO();
  const weeks = calendarWeeks(5, today);
  const days = streak(counts, today);
  const thisWeek = weeks[weeks.length - 1].reduce((n, d) => n + (counts.get(d) ?? 0), 0);

  // Group by day, newest first; undated stubs last.
  const groups = new Map<string, Stub[]>();
  for (const s of stubs) {
    const key = s.day ?? "earlier";
    groups.set(key, [...(groups.get(key) ?? []), s]);
  }

  return (
    <>
      <TopBar />
      <main className={styles.main}>
        <Link href="/" className={styles.back}>
          <Icon name="back" size={18} />
          All lists
        </Link>

        <section className={styles.hero}>
          <p className={styles.kicker}>The stub box</p>
          <h1>
            <span className={styles.big}>
              <RollingNumber value={stubs.length} />
            </span>{" "}
            {stubs.length === 1 ? "thing done" : "things done"}
          </h1>
          <p className={styles.summary}>
            {thisWeek} this week
            {days > 1 && (
              <>
                {" · "}
                <strong>{days}-day streak</strong>
              </>
            )}
          </p>
        </section>

        <section className={styles.card} aria-labelledby="card-title">
          <h2 id="card-title" className={styles.cardTitle}>
            Punch card · last 5 weeks
          </h2>
          <div className={styles.grid} role="img" aria-label={`${stubs.filter((s) => s.day && s.day >= weeks[0][0]).length} things done in the last five weeks`}>
            {DAYS.map((d, i) => (
              <span key={i} className={styles.dayName} aria-hidden="true">
                {d}
              </span>
            ))}
            {weeks.flat().map((day, i) => {
              const n = counts.get(day) ?? 0;
              return (
                <span
                  key={day}
                  className={styles.hole}
                  data-level={n === 0 ? 0 : n < 3 ? 1 : n < 5 ? 2 : 3}
                  data-today={day === today || undefined}
                  data-future={day > today || undefined}
                  title={`${dueLabel(day, today)}: ${n} done`}
                  style={{ "--i": i } as React.CSSProperties}
                />
              );
            })}
          </div>
        </section>

        {stubs.length === 0 ? (
          <p className={styles.empty}>
            Nothing here yet. Punch an item on any list and its stub lands in this box.
          </p>
        ) : (
          [...groups].slice(0, showAll ? undefined : RECENT_DAYS).map(([day, group]) => (
            <section key={day} className={styles.day} aria-label={day === "earlier" ? "Earlier" : dueLabel(day, today)}>
              <h2 className={styles.dayTitle}>
                {day === "earlier" ? "Earlier" : dueLabel(day, today)}
                <span>{group.length}</span>
              </h2>
              <ul className={styles.stubs}>
                {group.map(({ item, list }) => (
                  <li key={item.id} className={styles.stub} data-ink={inkFor(list)}>
                    <span className={styles.stubText}>{item.text}</span>
                    <Link href={`/list?id=${list.id}`} className={styles.stubList}>
                      {list.name}
                    </Link>
                    {item.doneAt && (
                      <time className={styles.stubTime} dateTime={item.doneAt.toDate().toISOString()}>
                        {item.doneAt.toDate().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                      </time>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
        {!showAll && groups.size > RECENT_DAYS && (
          <button className={`button ghost ${styles.more}`} onClick={() => setShowAll(true)}>
            Show {groups.size - RECENT_DAYS} older {groups.size - RECENT_DAYS === 1 ? "day" : "days"}
          </button>
        )}
      </main>
    </>
  );
}
