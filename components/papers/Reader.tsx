"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import ThemeSwitch from "@/components/ThemeSwitch";
import PdfPages, { openPdf, type Pdf } from "@/components/papers/PdfPages";
import copy from "@/content/words.json";
import { paperFrom, type Paper, type Section } from "@/lib/paper-html";
import { paintMark, selected, unpaintMark } from "@/lib/paper-marks";
import { inOrder, notesFile, read, write, type Mark } from "@/lib/paper-store";
import { arxivId, readHref } from "@/lib/papers";

const words = copy.papers.reader;

type View = { kind: "ask" } | { kind: "loading" } | { kind: "html"; paper: Paper } | { kind: "pdf"; pdf: Pdf } | { kind: "fail" };
type Pick = Omit<Mark, "id" | "note"> & { x: number; y: number };

/**
 * A paper on our page, as a notebook: what's in it on the left, the paper in the middle, the reader's notes on the right. The paper comes
 * straight from arXiv to the reader's browser; what they mark and write stays there.
 */
export default function Reader({ known }: { known: Record<string, { title: string; by: string }> }) {
  const [id, setId] = useState("");
  const [view, setView] = useState<View>({ kind: "loading" });
  const [marks, setMarks] = useState<Mark[]>([]);
  const [pick, setPick] = useState<Pick | null>(null);
  const [notes, setNotes] = useState(false);
  const [big, setBig] = useState(false);
  const [saved, setSaved] = useState(false);
  const [now, setNow] = useState(0);
  const [title, setTitle] = useState("");
  const [ask, setAsk] = useState("");
  const [full, setFull] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const marksNow = useRef(marks);
  marksNow.current = marks;

  // which paper, from the address
  useEffect(() => {
    document.documentElement.dataset.ready = "";
    const wanted = arxivId(new URLSearchParams(location.search).get("id") ?? "");
    if (!wanted) return void setView({ kind: "ask" });
    setId(wanted);
    const kept = read(wanted);
    setMarks(kept.marks ?? []);
    setSaved(!!kept.saved);
    setBig(!!kept.big);
    setTitle(known[wanted.replace(/v\d+$/, "")]?.title ?? kept.title ?? "");
    const stop = new AbortController();
    (async () => {
      const web = await fetch(`https://arxiv.org/html/${wanted}`, { signal: stop.signal })
        .then(async (r) => (r.ok ? paperFrom(await r.text(), r.url) : null))
        .catch(() => null);
      if (stop.signal.aborted) return;
      if (web) {
        setTitle((t) => web.title || t);
        setView({ kind: "html", paper: web });
        return;
      }
      const pdf = await openPdf(wanted);
      if (stop.signal.aborted) return;
      setView({ kind: "pdf", pdf });
      // most PDFs say what they're called: better in the notebook than a number
      const meta = await pdf.doc.getMetadata().catch(() => null);
      const named = String((meta?.info as { Title?: unknown } | undefined)?.Title ?? "").trim();
      if (named && !stop.signal.aborted) setTitle((t) => t || named);
    })().catch(() => !stop.signal.aborted && setView({ kind: "fail" }));
    return () => stop.abort();
  }, [known]);

  // said again when the paper arrives: a name we knew from the start is written over by the page's own as it finishes loading
  useEffect(() => {
    if (title) document.title = `${title} · ${copy.papers.title}`;
  }, [title, view]);

  /** back to the place the reader left */
  const resume = useCallback(() => {
    const { at } = read(id);
    if (at && at > 0.02 && !location.hash) scrollTo({ top: at * (document.documentElement.scrollHeight - innerHeight), behavior: "instant" });
  }, [id]);

  // the web version goes in as it is, with its marks, at the place the reader left
  useEffect(() => {
    if (view.kind !== "html") return;
    const el = sheet.current!;
    el.replaceChildren(view.paper.body);
    for (const m of marksNow.current) paintMark(view.paper.body, m);
    resume();
  }, [view, resume]);

  const onPage = useCallback((layer: HTMLElement, page: number) => {
    for (const m of marksNow.current) if (m.page === page) paintMark(layer, m);
  }, []);

  const sections: Section[] = view.kind === "html" ? view.paper.sections : [];
  const pages = view.kind === "pdf" ? view.pdf.doc.numPages : 0;

  // where the reader has got to: shown here and on the paper's card
  useEffect(() => {
    if (view.kind !== "html" && view.kind !== "pdf") return;
    let wait = 0;
    let frame = 0;
    const look = () => {
      frame = 0;
      const parts = view.kind === "html" ? sections.map((s) => document.getElementById(s.id)) : [...document.querySelectorAll<HTMLElement>(".pdf-page")];
      let i = 0;
      parts.forEach((p, n) => p && p.getBoundingClientRect().top < innerHeight * 0.4 && (i = n));
      setNow(i);
      clearTimeout(wait);
      wait = window.setTimeout(() => {
        if (scrollY < 300 || !parts.length) return;
        const at = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
        const where = view.kind === "pdf" ? `Page ${i + 1} of ${parts.length}` : `Section ${i + 1} of ${parts.length}`;
        write(id, { where, at: Math.round(at * 1000) / 1000, title });
      }, 500);
    };
    const onScroll = () => void (frame ||= requestAnimationFrame(look));
    addEventListener("scroll", onScroll, { passive: true });
    look();
    return () => {
      removeEventListener("scroll", onScroll);
      clearTimeout(wait);
      cancelAnimationFrame(frame);
    };
    // the parts are those of this view
  }, [view, id, title]); // eslint-disable-line react-hooks/exhaustive-deps

  // the words the reader has selected, if they're in the paper
  useEffect(() => {
    let wait = 0;
    const look = () => {
      const sel = getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return setPick(null);
      const range = sel.getRangeAt(0);
      const start = range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement;
      const root = start?.closest<HTMLElement>(".textLayer, .ax");
      const found = root && selected(root, range);
      if (!found) return setPick(null);
      const box = range.getBoundingClientRect();
      setPick({ ...found, ...(root.dataset.page ? { page: Number(root.dataset.page) } : {}), x: Math.min(Math.max(box.left + box.width / 2, 80), innerWidth - 80), y: Math.max(box.top, 60) });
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

  const keepMarks = (next: Mark[]) => {
    setMarks(next);
    setFull(!write(id, { marks: next, title }));
  };
  const rootOf = (m: { page?: number }) => (m.page ? document.querySelector<HTMLElement>(`.textLayer[data-page="${m.page}"]`) : sheet.current?.querySelector<HTMLElement>(".ax"));

  const add = () => {
    if (!pick) return;
    const { x, y, ...found } = pick;
    void x, void y;
    const mark = { ...found, id: Math.random().toString(36).slice(2, 9), note: "" };
    const root = rootOf(mark);
    if (!root || !paintMark(root, mark)) return;
    keepMarks([...marks, mark].sort(inOrder));
    getSelection()?.removeAllRanges();
    setPick(null);
  };
  const drop = (m: Mark) => {
    const root = rootOf(m);
    if (root) unpaintMark(root, m.id);
    keepMarks(marks.filter((x) => x.id !== m.id));
  };
  const show = (m: Mark) => {
    const el = document.querySelector(`[data-mark="${m.id}"]`) ?? (m.page ? document.getElementById(`p-page-${m.page}`) : null);
    if (!el) return;
    if (matchMedia("(width <= 900px)").matches) setNotes(false);
    el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  // a press on a marked word opens the notes at it
  const press = (e: React.MouseEvent) => {
    const mark = (e.target as Element).closest<HTMLElement>("[data-mark]");
    if (!mark || !getSelection()?.isCollapsed) return;
    setNotes(true);
    requestAnimationFrame(() => document.getElementById(`note-${mark.dataset.mark}`)?.focus());
  };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([notesFile(id, title || id, marks)], { type: "text/markdown" }));
    a.download = `notes-${id.replace("/", "-")}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  if (view.kind === "ask")
    return (
      <main className="reader-ask">
        <h1>{words.ask}</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const got = arxivId(ask);
            if (got) location.assign(readHref(got));
          }}
        >
          <label htmlFor="which">{copy.papers.findShort}</label>
          <input id="which" className="field" value={ask} onChange={(e) => setAsk(e.target.value)} autoComplete="off" spellCheck={false} />
          <button type="submit" className="go" disabled={!arxivId(ask)}>
            {words.open}
          </button>
        </form>
        <a className="quiet" href="/papers">
          {words.back}
        </a>
      </main>
    );

  const list = (
    <ol>
      {sections.map((s, i) => (
        <li key={s.id}>
          <a href={`#${s.id}`} aria-current={i === now ? "true" : undefined}>
            {s.title}
          </a>
        </li>
      ))}
      {Array.from({ length: pages }, (_, i) => (
        <li key={i}>
          <a href={`#p-page-${i + 1}`} aria-current={i === now ? "true" : undefined}>
            Page {i + 1}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="reader" data-big={big || undefined} data-notes={notes || undefined}>
      <header className="reader-bar">
        <a href="/papers" className="reader-back">
          <Icon name="prev" />
          <span>{copy.papers.title}</span>
        </a>
        <p>{title || (id && `arXiv ${id}`)}</p>
        <button
          type="button"
          aria-label={words.bigger}
          aria-pressed={big}
          onClick={() => {
            setBig(!big);
            write(id, { big: !big });
          }}
        >
          <Icon name="type" />
        </button>
        <ThemeSwitch />
        <button
          type="button"
          aria-label={words.save}
          aria-pressed={saved}
          className="reader-save"
          onClick={() => {
            setSaved(!saved);
            setFull(!write(id, { saved: !saved, title }));
          }}
        >
          <Icon name="bookmark" />
        </button>
        <a href={`https://arxiv.org/abs/${id}`} className="reader-original">
          {copy.papers.daily.original}
        </a>
        <button type="button" className="reader-notes" aria-expanded={notes} aria-controls="notes" onClick={() => setNotes(!notes)}>
          <Icon name="pen" />
          <span>
            {words.notes}
            {marks.length ? ` ${marks.length}` : ""}
          </span>
        </button>
      </header>

      <nav className="reader-rail" aria-label={words.contents}>
        {list}
      </nav>
      <main className="reader-main">
        {sections.length || pages ? (
          <details className="reader-contents">
            <summary>{words.contents}</summary>
            <div onClick={(e) => (e.target as Element).closest("a") && e.currentTarget.closest("details")!.removeAttribute("open")}>{list}</div>
          </details>
        ) : null}
        {view.kind === "loading" ? <p className="reader-wait">{words.opening}</p> : null}
        {view.kind === "fail" ? (
          <div className="reader-wait">
            <p>{words.failed}</p>
            <a className="go" href={`https://arxiv.org/abs/${id}`}>
              {words.atArxiv}
            </a>
          </div>
        ) : null}
        {view.kind === "html" ? <div ref={sheet} onClick={press} /> : null}
        {view.kind === "pdf" ? (
          <div onClick={press}>
            <PdfPages pdf={view.pdf} onLaid={resume} onPage={onPage} />
          </div>
        ) : null}
        {view.kind === "html" || view.kind === "pdf" ? <p className="reader-from">{words.from}</p> : null}
      </main>

      <aside id="notes" className="reader-side" aria-label={words.notes}>
        <div className="reader-side-top">
          <h2>{words.notes}</h2>
          <button type="button" aria-label="Close notes" onClick={() => setNotes(false)}>
            <Icon name="close" />
          </button>
        </div>
        <p className="reader-private">{words.private}</p>
        {full ? <p role="alert">{words.full}</p> : null}
        {marks.length ? (
          <>
            <ol>
              {marks.map((m) => (
                <li key={m.id}>
                  <button type="button" className="reader-quote" onClick={() => show(m)}>
                    {m.quote}
                  </button>
                  <textarea id={`note-${m.id}`} aria-label={`Note on: ${m.quote.slice(0, 60)}`} placeholder={words.write} rows={2} value={m.note} onChange={(e) => keepMarks(marks.map((x) => (x.id === m.id ? { ...x, note: e.target.value } : x)))} />
                  <button type="button" className="reader-drop" onClick={() => drop(m)}>
                    {words.remove}
                  </button>
                </li>
              ))}
            </ol>
            <button type="button" className="quiet" onClick={download}>
              {words.takeAway}
            </button>
          </>
        ) : (
          <p className="reader-none">{words.none}</p>
        )}
      </aside>

      {pick ? (
        // the press must not clear the selection before it's marked
        <button type="button" className="reader-mark" style={{ left: pick.x, top: pick.y }} onPointerDown={(e) => e.preventDefault()} onClick={add}>
          {words.mark}
        </button>
      ) : null}
    </div>
  );
}
