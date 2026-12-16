"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Mark } from "@/components/Logo";
import type { TocRow } from "@/components/learn/CourseContents";

// One contents row, set like a book's table of contents: the title, a dotted leader that fills the rest of the
// title's LAST line, and the minutes (or PLANNED) at the right edge. No lesson number, and every row has the same
// size and weight, written or planned; a long title wraps under itself and the leader follows it down.
//
// How the leader works: the dots run along the bottom of the whole row, and the title and the meta carry the
// page's own background, so the dots only show in the gap between them on the last line.

export function TocLine({ r, size = "sm" }: { r: TocRow; size?: "sm" | "ui" }) {
  const meta = r.minutes ? `${r.minutes} min` : "Planned";
  const lead = size === "ui" ? "leading-[22px]" : "leading-[21px]";
  // the title steps down a size as the columns narrow (toc-title-*), so it fits on one line where it can
  return (
    <span data-fade className={`relative block pr-[58px] text-balance ${size === "ui" ? "toc-title-ui" : "toc-title-sm"} ${lead}`}>
      <span aria-hidden="true" className="absolute bottom-[6px] left-0 right-1 border-b-[1.5px] border-dotted border-line-2" />
      <span
        className={`relative bg-desk pr-2 underline-offset-[5px] decoration-tone-vivid decoration-[1.5px] [box-decoration-break:clone] group-hover:underline group-focus-visible:underline ${
          r.href ? "text-ink" : "text-ink-2"
        }`}
      >
        {r.title}
      </span>
      <span
        className={`absolute bottom-0 right-0 bg-desk pl-2 font-mono text-2xs uppercase tracking-[0.04em] transition-colors group-hover:text-tone-deep dark:group-hover:text-tone-cover ${lead} ${
          r.href ? "text-ink-2" : "text-muted"
        }`}
      >
        {meta}
      </span>
    </span>
  );
}

// Peek: point at a row and the rest of the page washes out, the row stays sharp on top, and the lesson's picture
// pops up beside it. Moving to another row fades the picture out and pops the next one in. Mouse only: touch and
// keyboard readers get the plain list, whose link text says the same thing.

export type Preview = { title: string; code: string; art: ReactNode; style?: CSSProperties };

const W = 236; // the picture's size: 16:10
const H = 148;
const GAP = 14;

export function usePeek() {
  const [peek, setPeek] = useState<string | null>(null); // the raised row; the wash is on while there is one
  const [card, setCard] = useState<{ key: string; x: number; y: number } | null>(null);
  const [show, setShow] = useState(false);
  const cur = useRef<string | null>(null);
  const showing = useRef(false);
  const timers = useRef<number[]>([]);
  const fine = useRef(false);

  const clear = () => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  };
  const reveal = (on: boolean) => {
    showing.current = on;
    setShow(on);
  };
  const reset = useCallback(() => {
    clear();
    cur.current = null;
    setPeek(null);
    reveal(false);
  }, []);

  useEffect(() => {
    const mq = matchMedia("(hover: hover) and (pointer: fine)");
    const on = () => (fine.current = mq.matches);
    on();
    mq.addEventListener("change", on);
    // the page moves under a still pointer when it scrolls: let go
    addEventListener("scroll", reset, { passive: true });
    return () => {
      mq.removeEventListener("change", on);
      removeEventListener("scroll", reset);
      clear();
    };
  }, [reset]);

  const onPointerMove = useCallback((e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !fine.current) return;
    const row = (e.target as Element).closest<HTMLElement>("[data-row]");
    const k = row?.dataset.row ?? null;
    if (k === cur.current) return;
    cur.current = k;
    clear();
    if (!row || !k) {
      // a short grace, so crossing a heading between two rows doesn't flash the page
      timers.current.push(window.setTimeout(() => (setPeek(null), reveal(false)), 140));
      return;
    }
    setPeek(k);
    const r = (row.querySelector("[data-fade]") ?? row).getBoundingClientRect();
    let x = r.right + GAP;
    if (x + W > innerWidth - 12) x = Math.max(12, r.left - W - GAP);
    const y = Math.max(76, Math.min(r.top + r.height / 2 - H / 2, innerHeight - H - 12));
    const place = () => {
      setCard({ key: k, x, y });
      reveal(true);
    };
    if (showing.current) {
      reveal(false);
      timers.current.push(window.setTimeout(place, 110));
    } else place();
  }, []);

  return { peek, card, show, bind: { onPointerMove, onPointerLeave: reset } };
}

/** the wash over the page, and the picture: render once per list */
export function PeekLayer({ on, card, show, preview }: { on: boolean; card: { x: number; y: number } | null; show: boolean; preview?: Preview }) {
  return (
    <>
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[60] bg-desk/[0.86] transition-opacity duration-300 ease-out motion-reduce:transition-none ${on ? "opacity-100" : "opacity-0"}`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[62] origin-left transition-[opacity,scale] duration-150 ease-out motion-reduce:transition-none ${
          show && preview ? "scale-100 opacity-100" : "scale-[0.96] opacity-0"
        }`}
        style={{ width: W, height: H, transform: card ? `translate3d(${card.x}px, ${card.y}px, 0)` : undefined, ...preview?.style }}
      >
        {preview ? (
          <figure className="relative flex h-full flex-col overflow-hidden rounded-sm bg-sheet shadow-float ring-1 ring-line">
            <span className="absolute inset-0 bg-[radial-gradient(var(--color-line-2)_1px,transparent_1.2px)] bg-size-[10px_10px] opacity-60" />
            <figcaption className="relative px-4 pt-2.5 text-center text-xs leading-4 text-balance text-ink">{preview.title}</figcaption>
            <div className="relative grid min-h-0 flex-1 place-items-center">
              <div className="w-[66px] drop-shadow-[0_8px_10px_rgb(30_24_16/0.2)]">{preview.art}</div>
            </div>
            <div className="relative flex items-center justify-between px-2.5 pb-2 font-mono text-2xs uppercase leading-none tracking-[0.04em] text-muted">
              <span>{preview.code}</span>
              <Mark className="size-3" />
            </div>
          </figure>
        ) : null}
      </div>
    </>
  );
}
