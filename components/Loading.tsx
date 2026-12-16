import styles from "./Loading.module.css";

export function Loading() {
  return (
    <div className={styles.wrap} role="status">
      <span className={styles.ticket} aria-hidden="true" />
      <span className="visually-hidden">Loading</span>
    </div>
  );
}
