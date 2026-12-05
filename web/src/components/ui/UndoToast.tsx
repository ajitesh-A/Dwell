"use client";

import type { Ref } from "react";

/** Fixed confirmation with a 5s undo window; announced politely to AT. */
export function UndoToast({
  message,
  onUndo,
  toastRef,
}: {
  message: string;
  onUndo: () => void;
  toastRef?: Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={toastRef}
      role="status"
      tabIndex={-1}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-30 flex w-[min(28rem,calc(100%-2rem))] -translate-x-1/2 items-center justify-between gap-3 rounded-xl border px-4 py-3 shadow-lg"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      <span className="min-w-0 text-sm">{message}</span>
      <button className="btn shrink-0" onClick={onUndo}>
        Undo
      </button>
    </div>
  );
}
