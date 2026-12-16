import styles from "./Stamp.module.css";

/** A rubber stamp that slams onto a ticket, e.g. "All done". */
export function Stamp({ children }: { children: React.ReactNode }) {
  return <span className={styles.stamp}>{children}</span>;
}
