"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SIZES, type Face } from "./types";

// The Aa panel, opened from either bar: five reading sizes stepped with a small and a large A, serif or sans, reading
// mode and sounds, and the way back to the default. Like the reading controls in a book app, it sits just under the
// button that opened it, and closes on Escape or a click outside.

type Props = {
  open: boolean;
  from: HTMLElement | null;
  size: number;
  face: Face;
  read: boolean;
  mute: boolean;
  onSize: (n: number) => void;
  onFace: (f: Face) => void;
  onRead: () => void;
  onMute: () => void;
  onReset: () => void;
  onClose: () => void;
};

export default function Panel(p: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ top: number; right: number } | null>(null);

  useLayoutEffect(() => {
    if (!p.open || !p.from) return;
    const place = () => {
      const r = p.from!.getBoundingClientRect();
      setAt({ top: Math.round(r.bottom + 8), right: Math.max(12, Math.round(innerWidth - r.right - 4)) });
    };
    place();
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, [p.open, p.from]);

  const { open, from, onClose } = p;
  useEffect(() => {
    if (!open) return;
    box.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      onClose();
      from?.focus({ preventScroll: true });
    };
    const away = (e: PointerEvent) => {
      const t = e.target as Element;
      if (!box.current?.contains(t) && !t.closest?.(".rd-aa")) onClose();
    };
    const scroll = () => onClose();
    addEventListener("keydown", key, true);
    document.addEventListener("pointerdown", away);
    // the panel belongs to the bar it opened from: scrolling far closes it
    let start = scrollY;
    const far = () => Math.abs(scrollY - start) > 240 && scroll();
    addEventListener("scroll", far, { passive: true });
    start = scrollY;
    return () => {
      removeEventListener("keydown", key, true);
      document.removeEventListener("pointerdown", away);
      removeEventListener("scroll", far);
    };
  }, [open, from, onClose]);

  if (!open) return null;
  return (
    <div
      ref={box}
      id="rd-panel"
      role="dialog"
      aria-label="Reading settings"
      className="rd-panel"
      style={at ? { top: at.top, right: at.right } : { visibility: "hidden" }}
    >
      <div className="steps">
        <button type="button" aria-label="Smaller text" disabled={p.size <= 0} onClick={() => p.onSize(p.size - 1)}>
          A
        </button>
        <span aria-hidden="true" />
        <button type="button" aria-label="Larger text" disabled={p.size >= SIZES.length - 1} onClick={() => p.onSize(p.size + 1)} className="big">
          A
        </button>
      </div>
      <p className="dots">
        {SIZES.map((s, i) => (
          <span key={s} aria-hidden="true" data-at={i === p.size ? "on" : i < p.size ? "past" : undefined} />
        ))}
        <span className="sr-only" aria-live="polite">
          Text size: {SIZES[p.size]}, {p.size + 1} of {SIZES.length}
        </span>
      </p>
      <div className="seg" role="group" aria-label="Typeface">
        <button type="button" aria-pressed={p.face === "serif"} onClick={() => p.onFace("serif")} className="serif">
          Serif
        </button>
        <button type="button" aria-pressed={p.face === "sans"} onClick={() => p.onFace("sans")}>
          Sans
        </button>
      </div>
      <div className="rows">
        <label>
          Reading mode
          <button type="button" role="switch" aria-checked={p.read} aria-label="Reading mode" onClick={p.onRead} className="sw">
            <span />
          </button>
        </label>
        <label>
          Sounds
          <button type="button" role="switch" aria-checked={!p.mute} aria-label="Sounds" onClick={p.onMute} className="sw">
            <span />
          </button>
        </label>
      </div>
      <button type="button" className="reset" onClick={p.onReset}>
        Back to default
      </button>
    </div>
  );
}
