"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import copy from "@/content/words.json";
import { paintMark, selected, unpaintMark } from "@/lib/paper-marks";
import { inOrder, MARKERS, notesFile, read, write, type Mark } from "@/lib/paper-store";
import { fill } from "@/lib/words";

// A paper's notebook, in the reader's own browser: select words to mark them in one of four colours, write beside a mark, and take
// the lot away as a file. The page's words are under `.rd-article`, or a PDF page's under `.textLayer[data-page]`.

const words = copy.papers.reader;

type Pick = Omit<Mark, "id" | "note" | "c"> & { x: number; y: number };
type Where = { page?: number };

const article = () => document.querySelector<HTMLElement>(".rd-article");
const rootOf = (m: Where) => (m.page ? document.querySelector<HTMLElement>(`.textLayer[data-page="${m.page}"]`) : article());
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** a mark with something written beside it is underlined as well */
function noted(marks: readonly Mark[]) {
  for (const m of marks) for (const el of document.querySelectorAll(`[data-mark="${m.id}"]`)) el.toggleAttribute("data-noted", !!m.note.trim());
}

export type Notes = ReturnType<typeof useNotes>;

/** `from` is where the paper is, for the file; empty until it's known which paper this is */
export function useNotes(id: string, title: string, from?: string) {
  const [marks, setMarks] = useState<Mark[]>([]);
  const [pick, setPick] = useState<Pick | null>(null);
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(false);
  const now = useRef(marks);
  now.current = marks;

  /** puts the marks on the words, once they're on the page: all of them, or those of one PDF page */
  const paint = useCallback(
    (page?: number) => {
      const kept = id ? (read(id).marks ?? []) : [];
      for (const m of kept) {
        if (page ? m.page !== page : m.page) continue;
        const root = rootOf(m);
        if (root && !root.querySelector(`[data-mark="${m.id}"]`)) paintMark(root, m);
      }
      noted(kept);
    },
    [id],
  );

  useEffect(() => {
    setMarks(id ? (read(id).marks ?? []) : []);
  }, [id]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && !document.querySelector("dialog[open]") && setOpen(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  // the words the reader has selected, if they're in the paper
  useEffect(() => {
    let wait = 0;
    const look = () => {
      const sel = getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return setPick(null);
      const range = sel.getRangeAt(0);
      const start = range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement;
      const root = start?.closest<HTMLElement>(".textLayer, .rd-article");
      const found = root && selected(root, range);
      if (!found) return setPick(null);
      const box = range.getBoundingClientRect();
      setPick({ ...found, ...(root.dataset.page ? { page: Number(root.dataset.page) } : {}), x: Math.min(Math.max(box.left + box.width / 2, 110), innerWidth - 110), y: Math.max(box.top, 70) });
    };
    const soon = () => {
      clearTimeout(wait);
      wait = window.setTimeout(look, 180);
    };
    document.addEventListener("selectionchange", soon);
    addEventListener("scroll", soon, { passive: true });
    return () => {
      document.removeEventListener("selectionchange", soon);
      removeEventListener("scroll", soon);
      clearTimeout(wait);
    };
  }, []);

  const keep = (next: Mark[]) => {
    setMarks(next);
    setFull(!write(id, { marks: next, title }));
    noted(next);
  };

  return {
    marks,
    pick,
    open,
    full,
    setOpen,
    paint,
    add(c: number) {
      if (!pick || !id) return;
      const { x, y, ...found } = pick;
      void x, void y;
      const mark: Mark = { ...found, id: Math.random().toString(36).slice(2, 9), note: "", c };
      const root = rootOf(mark);
      if (!root || !paintMark(root, mark)) return;
      keep([...now.current, mark].sort(inOrder));
      getSelection()?.removeAllRanges();
      setPick(null);
      return mark.id;
    },
    write: (m: Mark, note: string) => keep(now.current.map((x) => (x.id === m.id ? { ...x, note } : x))),
    colour(m: Mark, c: number) {
      for (const el of document.querySelectorAll(`[data-mark="${m.id}"]`)) el.setAttribute("data-c", String(c));
      keep(now.current.map((x) => (x.id === m.id ? { ...x, c } : x)));
    },
    drop(m: Mark) {
      const root = rootOf(m);
      if (root) unpaintMark(root, m.id);
      keep(now.current.filter((x) => x.id !== m.id));
    },
    show(m: Mark) {
      const el = document.querySelector<HTMLElement>(`[data-mark="${m.id}"]`) ?? (m.page ? document.getElementById(`p-page-${m.page}`) : null);
      if (!el) return;
      unfold(el);
      if (matchMedia("(width < 1180px)").matches) setOpen(false);
      el.scrollIntoView({ block: "center", behavior: calm() ? "instant" : "smooth" });
    },
    /** a press on a marked word opens the notes at it */
    press(e: { target: EventTarget | null }) {
      const mark = (e.target as Element).closest<HTMLElement>("[data-mark]");
      if (!mark || (e.target as Element).closest("a") || !getSelection()?.isCollapsed) return;
      setOpen(true);
      requestAnimationFrame(() => document.getElementById(`note-${mark.dataset.mark}`)?.focus());
    },
    download() {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([notesFile(id, title || id, now.current, from)], { type: "text/markdown" }));
      a.download = `notes-${id.replace("/", "-")}.md`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
  };
}

/** opens every fold an element is inside */
export function unfold(el: Element) {
  for (let d = el.closest("details"); d; d = d.parentElement?.closest("details") ?? null) d.open = true;
}

export function NotesButton({ notes }: { notes: Notes }) {
  const n = notes.marks.length;
  const tip = notes.open ? words.close : words.notes;
  return (
    <button type="button" className="rd-btn reader-notes" aria-expanded={notes.open} aria-controls="notes" aria-label={`${words.notes}${n ? `, ${n}` : ""}`} data-tip={tip} onClick={() => notes.setOpen(!notes.open)}>
      <Icon name="pen" />
      {n ? <b>{n}</b> : null}
    </button>
  );
}

function Pens({ on, onPick, label }: { on?: number; onPick: (c: number) => void; label: string }) {
  return (
    <span className="pens" role="group" aria-label={label}>
      {MARKERS.map((name, c) => (
        <button key={name} type="button" className="pen-dot" data-c={c} aria-label={name} aria-pressed={on === undefined ? undefined : on === c} onPointerDown={(e) => e.preventDefault()} onClick={() => onPick(c)} />
      ))}
    </span>
  );
}

/** the notes themselves, in the right margin, or from the bottom of a narrow screen; and the pens that come up over a selection */
export function NotesPanel({ notes }: { notes: Notes }) {
  const { marks, pick, open, full } = notes;
  return (
    <>
      <aside id="notes" className="rd-notes" aria-label={words.notes} data-open={open || undefined} inert={!open}>
        <div className="rd-notes-top">
          <h2>{words.notes}</h2>
          <button type="button" className="rd-btn" aria-label={words.close} onClick={() => notes.setOpen(false)}>
            <Icon name="close" />
          </button>
        </div>
        <p className="rd-notes-private">{words.private}</p>
        {full ? <p role="alert">{words.full}</p> : null}
        {marks.length ? (
          <>
            <ol>
              {marks.map((m) => (
                <li key={m.id} data-c={m.c ?? 0}>
                  <button type="button" className="rd-quote" onClick={() => notes.show(m)}>
                    {m.quote}
                  </button>
                  <textarea id={`note-${m.id}`} aria-label={fill(words.noteOn, { quote: m.quote.slice(0, 60) })} placeholder={words.write} rows={2} value={m.note} onChange={(e) => notes.write(m, e.target.value)} />
                  <p>
                    <Pens on={m.c ?? 0} label={words.colour} onPick={(c) => notes.colour(m, c)} />
                    <button type="button" className="rd-drop" onClick={() => notes.drop(m)}>
                      {words.remove}
                    </button>
                  </p>
                </li>
              ))}
            </ol>
            <button type="button" className="quiet" onClick={notes.download}>
              {words.takeAway}
            </button>
          </>
        ) : (
          <p className="rd-notes-none">{words.none}</p>
        )}
      </aside>
      {pick ? (
        // the press must not clear the selection before it's marked
        <div className="rd-pick" style={{ left: pick.x, top: pick.y }}>
          <Pens label={words.mark} onPick={(c) => notes.add(c)} />
          <button
            type="button"
            className="rd-pick-note"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => {
              const made = notes.add(0);
              if (!made) return;
              notes.setOpen(true);
              requestAnimationFrame(() => document.getElementById(`note-${made}`)?.focus());
            }}
          >
            {words.note}
          </button>
        </div>
      ) : null}
    </>
  );
}
