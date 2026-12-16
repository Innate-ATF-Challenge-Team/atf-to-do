import styles from "./PunchStrip.module.css";

const MAX_HOLES = 12;

/**
 * Progress as a row of punch holes: one per item (scaled down to 12 for long
 * lists), punched from the left as items get done. Decorative: the text next
 * to it says the same thing for screen readers.
 */
export function PunchStrip({ done, total }: { done: number; total: number }) {
  if (total === 0) return null;
  const holes = Math.min(total, MAX_HOLES);
  const punched = Math.round((done / total) * holes);
  return (
    <span className={styles.strip} aria-hidden="true">
      {Array.from({ length: holes }, (_, i) => (
        <span key={i} className={styles.hole} data-punched={i < punched || undefined} />
      ))}
    </span>
  );
}
