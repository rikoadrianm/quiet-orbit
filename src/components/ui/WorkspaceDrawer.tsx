"use client";

import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { QuietButton } from "./primitives";

export const drawerField = "w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm";

export function WorkspaceDrawer({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const panel = dialog.current;
    panel?.showModal();
    return () => panel?.close();
  }, []);

  return <dialog ref={dialog} aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); onClose(); }} className="fixed inset-y-0 right-0 left-auto m-0 h-full max-h-none w-full max-w-md overflow-auto border-l border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)] shadow-xl backdrop:bg-black/35">
    <header className="mb-5 flex items-start justify-between gap-4">
      <h2 id={titleId} className="font-serif-editorial text-2xl">{title}</h2>
      <QuietButton onClick={onClose} variant="ghost" size="sm">Close</QuietButton>
    </header>
    {children}
  </dialog>;
}
