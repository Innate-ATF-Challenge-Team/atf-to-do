"use client";

import { useEffect, useState } from "react";
import { applyTheme, readTheme, type Theme } from "@/lib/theme";
import { Icon, type IconName } from "./Icon";
import styles from "./ThemeSwitch.module.css";

const OPTIONS: [Theme, IconName, string][] = [
  ["auto", "monitor", "Match device"],
  ["light", "sun", "Light"],
  ["dark", "moon", "Dark"],
];

export function ThemeSwitch() {
  const [theme, setTheme] = useState<Theme>("auto");
  useEffect(() => setTheme(readTheme()), []);

  return (
    <div className={styles.switch} role="group" aria-label="Colour theme">
      {OPTIONS.map(([value, icon, label]) => (
        <button
          key={value}
          className={styles.option}
          aria-pressed={theme === value}
          aria-label={label}
          title={label}
          onClick={() => {
            applyTheme(value);
            setTheme(value);
          }}
        >
          <Icon name={icon} size={16} />
        </button>
      ))}
    </div>
  );
}
