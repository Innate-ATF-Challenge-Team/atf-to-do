import styles from "./Wordmark.module.css";

/** `inverse` is for placing the mark on a tangerine ground. */
export function Wordmark({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className={`${styles.mark} ${inverse ? styles.inverse : ""}`}>
      <span className={styles.stub}>ATF</span>
      <span className={styles.name}>To-Do</span>
    </span>
  );
}
