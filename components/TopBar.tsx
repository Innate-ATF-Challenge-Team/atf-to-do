"use client";

import { signOut } from "firebase/auth";
import Link from "next/link";
import { auth } from "@/lib/firebase";
import { useUser } from "./AuthProvider";
import { Icon } from "./Icon";
import { ThemeSwitch } from "./ThemeSwitch";
import { Wordmark } from "./Wordmark";
import styles from "./TopBar.module.css";

export function TopBar() {
  const user = useUser();
  return (
    <header className={styles.bar}>
      <Link href="/" className={styles.home} aria-label="ATF To-Do, all lists">
        <Wordmark />
      </Link>
      <div className={styles.account}>
        <span className={styles.email}>{user.email}</span>
        <Link href="/stubs" className="button ghost" aria-label="Stub box: what you've done">
          <Icon name="box" size={18} />
          <span className={styles.logoutText}>Stubs</span>
        </Link>
        <ThemeSwitch />
        <button className="button ghost" onClick={() => signOut(auth)} aria-label="Log out">
          <Icon name="logout" size={18} />
          <span className={styles.logoutText}>Log out</span>
        </button>
      </div>
    </header>
  );
}
