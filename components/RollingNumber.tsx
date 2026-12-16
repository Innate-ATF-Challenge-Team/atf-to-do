import styles from "./RollingNumber.module.css";

/**
 * A number whose digits roll like a ticket counter when it changes.
 * Screen readers get the plain number; the rolling columns are hidden.
 */
export function RollingNumber({ value }: { value: number }) {
  const digits = String(value).split("");
  return (
    <span className={styles.number}>
      <span className="visually-hidden">{value}</span>
      <span aria-hidden="true" className={styles.digits}>
        {digits.map((d, i) => (
          // Keyed from the right so the ones column stays the same element.
          <span key={digits.length - i} className={styles.column}>
            <span className={styles.strip} style={{ transform: `translateY(-${Number(d) * 10}%)` }}>
              {"0123456789".split("").map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
