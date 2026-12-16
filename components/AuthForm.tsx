"use client";

import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import Link from "next/link";
import { useState } from "react";
import { authErrorMessage, validateCredentials } from "@/lib/auth-errors";
import { auth } from "@/lib/firebase";
import { DemoTicket } from "./DemoTicket";
import { Icon } from "./Icon";
import { ThemeSwitch } from "./ThemeSwitch";
import { Wordmark } from "./Wordmark";
import styles from "./AuthForm.module.css";

const COPY = {
  login: {
    title: "Welcome back",
    submit: "Log in",
    busy: "Logging in…",
    switchText: "New here?",
    switchLink: "Create an account",
    switchHref: "/signup",
    passwordAutocomplete: "current-password",
  },
  signup: {
    title: "Make your first list",
    submit: "Create account",
    busy: "Creating account…",
    switchText: "Already have an account?",
    switchLink: "Log in",
    switchHref: "/login",
    passwordAutocomplete: "new-password",
  },
} as const;

/** Log in and sign up share one form. On success the AuthGuard redirects to "/". */
export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const copy = COPY[mode];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function resetPassword() {
    setNotice(null);
    if (!email.trim()) return setError("Enter your email above, then choose Forgot password.");
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      // Same message whether or not the account exists, so this can't be used
      // to find out who has an account.
      setNotice(`If ${email.trim()} has an account, a reset link is on its way. Check your inbox.`);
    } catch (err) {
      setError(authErrorMessage(err));
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const problem = validateCredentials(email, password);
    if (problem) return setError(problem);
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const signIn = mode === "login" ? signInWithEmailAndPassword : createUserWithEmailAndPassword;
      await signIn(auth, email.trim(), password);
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.theme}>
        <ThemeSwitch />
      </div>
      <div className={styles.ticket}>
        <section className={styles.stub} aria-hidden="true">
          <Wordmark inverse />
          <p className={styles.pitch}>
            Make a list.
            <br />
            Punch it out.
          </p>
          <div className={styles.demo}>
            <DemoTicket />
          </div>
          <p className={styles.admit}>Admit one · every device</p>
        </section>

        <form className={styles.form} onSubmit={submit} noValidate>
          <h1>{copy.title}</h1>

          <label className={styles.label}>
            Email
            <input
              className="field"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <div className={styles.label}>
            <span className={styles.labelRow}>
              <label htmlFor="password">Password</label>
              {mode === "login" && (
                <button type="button" className={styles.linkButton} onClick={resetPassword}>
                  Forgot password?
                </button>
              )}
            </span>
            <span className={styles.passwordWrap}>
              <input
                id="password"
                className="field"
                type={showPassword ? "text" : "password"}
                autoComplete={copy.passwordAutocomplete}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className={`icon-button ${styles.reveal}`}
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                <Icon name={showPassword ? "eyeOff" : "eye"} size={18} />
              </button>
            </span>
            {mode === "signup" && <span className={styles.hint}>At least 6 characters.</span>}
          </div>

          {error && (
            <p className="alert" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className={styles.notice} role="status">
              {notice}
            </p>
          )}

          <button className="button" type="submit" disabled={busy}>
            {busy ? copy.busy : copy.submit}
          </button>

          <p className={styles.switch}>
            {copy.switchText} <Link href={copy.switchHref}>{copy.switchLink}</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
