"use client";

import { useEffect, useRef, type FormEvent, type ReactNode } from "react";

/** A modal form. The browser handles focus, Escape and the backdrop. */
export function Dialog({ title, action, onSubmit, onClose, onDelete, children }: {
  title: string;
  action: string;
  onSubmit: (form: FormData) => void;
  onClose: () => void;
  onDelete?: { label: string; run: () => void };
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!dialog.current?.open) dialog.current?.showModal(); }, []);

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="dialog-title">
      <form onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit(new FormData(event.currentTarget));
        dialog.current?.close();
      }}>
        <h2 id="dialog-title">{title}</h2>
        {children}
        <div className="actions">
          <button className="button dark">{action}</button>
          <button type="button" className="button" onClick={() => dialog.current?.close()}>Cancel</button>
          {onDelete && <button type="button" className="textual danger" onClick={() => { onDelete.run(); dialog.current?.close(); }}>{onDelete.label}</button>}
        </div>
      </form>
    </dialog>
  );
}

export const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
