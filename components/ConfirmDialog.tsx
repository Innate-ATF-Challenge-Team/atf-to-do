"use client";

import { useEffect, useRef } from "react";
import styles from "./ConfirmDialog.module.css";

/** A native modal <dialog>: focus is trapped and Esc cancels, for free. */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
  tone = "danger",
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** "calm" for confirmations that don't destroy anything. */
  tone?: "danger" | "calm";
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className={styles.dialog} onCancel={onCancel} aria-labelledby="confirm-title">
      <h2 id="confirm-title">{title}</h2>
      <p>{body}</p>
      <div className={styles.actions}>
        <button className="button ghost" onClick={onCancel} autoFocus>
          Cancel
        </button>
        <button className={tone === "danger" ? "button danger" : "button"} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
