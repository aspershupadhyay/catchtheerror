"use client";

import { Warning } from "@phosphor-icons/react";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";

// The studio's own "are you sure?", in place of the browser's confirm() and prompt(): the same paper and type as
// the rest, with the action named on its button. For something that can't be undone, the person can be asked to
// type a word first. Escape, the backdrop or Cancel says no; focus returns to where it was.

type Ask = { title: string; body?: ReactNode; confirm: string; danger?: boolean; type?: string };

export function useConfirm() {
  const [ask, setAsk] = useState<(Ask & { done: (ok: boolean) => void }) | null>(null);
  const confirm = useCallback((a: Ask) => new Promise<boolean>((done) => setAsk({ ...a, done })), []);
  const dialog = ask ? (
    <ConfirmDialog
      {...ask}
      onClose={(ok) => {
        ask.done(ok);
        setAsk(null);
      }}
    />
  ) : null;
  return { confirm, dialog };
}

function ConfirmDialog({ title, body, confirm, danger, type, onClose }: Ask & { onClose: (ok: boolean) => void }) {
  const id = useId();
  const [typed, setTyped] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const back = useRef<Element | null>(null);
  const ready = !type || typed.trim() === type;

  useEffect(() => {
    back.current = document.activeElement;
    box.current?.querySelector<HTMLElement>(type ? "input" : "[data-cancel]")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(false);
      if (e.key === "Tab" && box.current) {
        const f = [...box.current.querySelectorAll<HTMLElement>("button:not(:disabled), input")];
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) (e.preventDefault(), f.at(-1)?.focus());
        else if (!e.shiftKey && i === f.length - 1) (e.preventDefault(), f[0]?.focus());
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      (back.current as HTMLElement | null)?.focus?.();
    };
  }, [onClose, type]);

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center p-4">
      <div aria-hidden="true" className="absolute inset-0 bg-ink/25 backdrop-blur-[2px] dark:bg-black/50" onClick={() => onClose(false)} />
      <div ref={box} role="alertdialog" aria-modal="true" aria-labelledby={`${id}-t`} aria-describedby={body ? `${id}-b` : undefined} className="popover relative w-full max-w-[420px] p-5">
        <div className="flex gap-3">
          {danger ? (
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-red-wash text-pen">
              <Warning aria-hidden="true" weight="bold" className="size-[18px]" />
            </span>
          ) : null}
          <div className="min-w-0">
            <h2 id={`${id}-t`} className="text-lg font-medium leading-snug tracking-tight">
              {title}
            </h2>
            {body ? (
              <div id={`${id}-b`} className="mt-1.5 text-sm leading-relaxed text-ink-2">
                {body}
              </div>
            ) : null}
          </div>
        </div>
        {type ? (
          <label className="mt-4 block text-sm text-ink-2">
            Type <code className="rounded bg-sheet-2 px-1.5 py-0.5 font-mono text-xs text-ink">{type}</code> to confirm
            <input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" spellCheck={false} className="field mt-2 block h-10 w-full px-3 font-mono text-sm" />
          </label>
        ) : null}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" data-cancel onClick={() => onClose(false)} className="btn btn-sm btn-line">
            Cancel
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={() => onClose(true)}
            className={`btn btn-sm ${danger ? "bg-pen text-white dark:text-desk hover:bg-[color-mix(in_srgb,var(--color-pen)_88%,black)]" : "btn-ink"}`}
          >
            {confirm}
          </button>
        </div>
      </div>
    </div>
  );
}
