"use client";

import { useCallback, useEffect, useState, useRef, type MouseEvent } from "react";
import { Icon } from "@/components/Icon";
import { PhoneTools } from "@/components/ThemeSwitch";
import PaperRail, { shortTitle, type Group } from "@/components/papers/PaperRail";
import PdfPages, { openPdf, type Pdf } from "@/components/papers/PdfPages";
import { NotesButton, NotesPanel, unfold, useNotes } from "@/components/reader/Notes";
import Frame from "@/components/reader/Reader";
import { headings } from "@/components/reader/Ruler";
import { store } from "@/components/reader/sound";
import copy from "@/content/words.json";
import { paperPage } from "@/lib/paper-cache";
import { paperFrom } from "@/lib/paper-html";
import { shape, type Shaped } from "@/lib/paper-shape";
import { read, write } from "@/lib/paper-store";
import { arxivId, FIELDS, fieldOf, readHref, type Known } from "@/lib/papers";
import { fill } from "@/lib/words";

const words = copy.papers.reader;

/** a paper as arXiv's web version gives it, set out (lib/paper-shape.ts) */
type Web = Omit<Shaped, "body"> & { nodes: Node[]; has: Part[]; date: string; field: string; licence: string };
type View = { kind: "ask" } | { kind: "loading" } | { kind: "html"; paper: Web } | { kind: "pdf"; pdf: Pdf } | { kind: "fail" };
/** what a reader can put away, and how each is found in a paper */
const PARTS = { cites: "cite.ax-cite-p", notes: ".ax-note, .ax-foot", refs: ".ax-refs", app: ".ax-app" } as const;
type Part = keyof typeof PARTS;
/** how many names are on show before "and N more" */
const NAMES = 6;

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const jump = (to: Element, block: ScrollLogicalPosition = "start") => {
  unfold(to);
  to.scrollIntoView({ block, behavior: calm() ? "instant" : "smooth" });
  // the place is lit for a moment, so the eye finds it
  to.classList.add("ax-here");
  setTimeout(() => to.classList.remove("ax-here"), 1800);
};

/**
 * A paper on our page, in the same frame as a lesson: the other papers on the left, the sections on the right, reading mode, the
 * reader's notes. The paper comes straight from arXiv to the reader's browser; what they mark and write stays there.
 */
export default function Reader({ known }: { known: Record<string, Known> }) {
  const [id, setId] = useState("");
  const [view, setView] = useState<View>({ kind: "loading" });
  const [saved, setSaved] = useState(false);
  const [hide, setHide] = useState<Part[]>([]);
  const [everyone, setEveryone] = useState(false);
  const [back, setBack] = useState<number | null>(null);
  const [kept, setKept] = useState("");
  const [ask, setAsk] = useState("");
  const sheet = useRef<HTMLElement>(null);

  const bare = id.replace(/v\d+$/, "");
  const meta = known[bare];
  const paper = view.kind === "html" ? view.paper : null;
  const title = paper?.title || meta?.title || kept;
  const field = meta?.topic ?? paper?.field ?? "Other";
  const authors = paper?.authors.length ? paper.authors : (meta?.authors ?? []);
  const notes = useNotes(id, title, id ? `https://arxiv.org/abs/${id}` : undefined);
  const { paint } = notes;

  // which paper, from the address
  useEffect(() => {
    document.documentElement.dataset.ready = "";
    setHide((store.get("paper-hide") ?? "").split(" ").filter((p): p is Part => p in PARTS));
    const wanted = arxivId(new URLSearchParams(location.search).get("id") ?? "");
    if (!wanted) return void setView({ kind: "ask" });
    setId(wanted);
    const had = read(wanted);
    setSaved(!!had.saved);
    setKept(had.title ?? "");
    const listed = known[wanted.replace(/v\d+$/, "")];
    const stop = new AbortController();
    (async () => {
      const got = await paperPage(wanted, stop.signal);
      if (stop.signal.aborted) return;
      const raw = got && paperFrom(got.text, got.url);
      if (raw) {
        const { body, ...shaped } = shape(raw.body, { title: listed?.title, authors: listed?.authors });
        const has = (Object.keys(PARTS) as Part[]).filter((p) => body.querySelector(PARTS[p]));
        setView({ kind: "html", paper: { ...shaped, nodes: [...body.childNodes], has, date: raw.date, field: fieldOf(raw.category), licence: raw.licence } });
        return;
      }
      const pdf = await openPdf(wanted);
      if (stop.signal.aborted) return;
      setView({ kind: "pdf", pdf });
      // most PDFs say what they're called: better in the notebook than a number
      const says = await pdf.doc.getMetadata().catch(() => null);
      const named = String((says?.info as { Title?: unknown } | undefined)?.Title ?? "").trim();
      if (named && !stop.signal.aborted) setKept((t) => t || named);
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

  // the paper goes onto the sheet, with its marks, at the place the reader left or the one the address names
  useEffect(() => {
    if (view.kind !== "html") return;
    sheet.current!.replaceChildren(...view.paper.nodes);
    paint();
    const to = location.hash && document.getElementById(location.hash.slice(1));
    if (to) jump(to);
    else resume();
  }, [view, paint, resume]);

  // where the reader has got to: shown on the paper's card
  useEffect(() => {
    if (view.kind !== "html" && view.kind !== "pdf") return;
    let wait = 0;
    const look = () => {
      clearTimeout(wait);
      wait = window.setTimeout(() => {
        const parts = headings(sheet.current);
        if (scrollY < 300 || !parts.length) return;
        let i = 0;
        parts.forEach((p, n) => p.getBoundingClientRect().top < innerHeight * 0.4 && (i = n));
        const at = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
        write(id, { where: fill(view.kind === "pdf" ? words.atPage : words.atSection, { i: i + 1, n: parts.length }), at: Math.round(at * 1000) / 1000, title });
      }, 500);
    };
    addEventListener("scroll", look, { passive: true });
    return () => {
      removeEventListener("scroll", look);
      clearTimeout(wait);
    };
  }, [view, id, title]);

  // having gone back by hand, there's nothing left to offer
  useEffect(() => {
    if (back === null) return;
    let left = false;
    const look = () => {
      const near = Math.abs(scrollY - back) < 160;
      if (!near) left = true;
      else if (left) setBack(null);
    };
    addEventListener("scroll", look, { passive: true });
    return () => removeEventListener("scroll", look);
  }, [back]);

  const press = (e: MouseEvent) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (a) {
      const to = document.getElementById(a.getAttribute("href")!.slice(1));
      if (!to) return;
      e.preventDefault();
      setBack((was) => was ?? scrollY);
      jump(to, to.matches(".ltx_bibitem, .ax-foot li, .ax-fig, .ax-eq") ? "center" : "start");
      return;
    }
    notes.press(e);
  };

  const flip = (p: Part) => {
    const next = hide.includes(p) ? hide.filter((x) => x !== p) : [...hide, p];
    setHide(next);
    store.set("paper-hide", next.join(" "));
  };

  if (view.kind === "ask")
    return (
      <main id="main" className="reader-ask">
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

  // the list on the left: this paper's field first. The arrows go to its neighbours there
  const fields = [...FIELDS].sort((a, b) => Number(b === field) - Number(a === field));
  const groups: Group[] = fields.flatMap((f) => {
    const items = Object.entries(known)
      .filter(([, p]) => p.topic === f)
      .map(([k, p]) => ({ href: readHref(k), title: shortTitle(p.title), current: k === bare }));
    return items.length ? [{ title: f === "Other" ? words.others : f, items }] : [];
  });
  const beside = groups.find((g) => g.items.some((p) => p.current))?.items ?? [];
  const at = beside.findIndex((p) => p.current);
  const abs = `https://arxiv.org/abs/${id}`;

  return (
    <Frame
      data={{ current: id || "paper", title: title ? shortTitle(title) : id, part: { title: field === "Other" ? copy.papers.title : field, href: "/papers" }, prev: beside[at - 1], next: at < 0 ? beside[0] : beside[at + 1], paper: true }}
      covered={notes.open}
      sidebar={
        <>
          <PaperRail groups={groups} label={words.others} load />
          <PhoneTools />
        </>
      }
      extra={
        <>
          <button
            type="button"
            className="rd-btn reader-save"
            aria-label={words.save}
            data-tip={words.save}
            aria-pressed={saved}
            onClick={() => {
              setSaved(!saved);
              write(id, { saved: !saved, title });
            }}
          >
            <Icon name="bookmark" />
          </button>
          <NotesButton notes={notes} />
        </>
      }
      side={
        <>
          <NotesPanel notes={notes} />
          {back !== null ? (
            <button
              type="button"
              className="ax-back"
              onClick={() => {
                scrollTo({ top: back, behavior: calm() ? "instant" : "smooth" });
                setBack(null);
              }}
            >
              {words.goBack}
            </button>
          ) : null}
        </>
      }
      head={
        <header className="rd-head ax-head">
          <p>
            <a href="/papers">{copy.papers.title}</a> <span>{field === "Other" ? "" : field}</span>
          </p>
          <h1 id="lesson-title">{title || (id && `arXiv ${id}`)}</h1>
          {authors.length ? (
            <p className="sub">
              {(everyone ? authors : authors.slice(0, NAMES)).join(", ")}
              {authors.length > NAMES ? (
                <>
                  {" "}
                  <button type="button" aria-expanded={everyone} onClick={() => setEveryone(!everyone)}>
                    {everyone ? words.fewer : fill(words.more, { n: authors.length - NAMES })}
                  </button>
                </>
              ) : null}
            </p>
          ) : null}
          {id ? (
            <p className="ax-meta">
              {[field === "Other" ? "" : field, paper?.date, `arXiv ${id}`].filter(Boolean).join(" · ")} ·{" "}
              <a className="ax-out" href={abs} target="_blank" rel="noopener noreferrer">
                {copy.papers.daily.original}
              </a>
            </p>
          ) : null}
          {paper?.printed ? (
            <details className="ax-printed" key={id}>
              <summary>{words.printed}</summary>
              <div
                ref={(el) => {
                  el?.replaceChildren(paper.printed!);
                }}
              />
            </details>
          ) : null}
          {paper?.has.length ? (
            <div className="ax-show" role="group" aria-label={words.show}>
              <span>{words.show}</span>
              {paper.has.map((p) => (
                <button key={p} type="button" aria-pressed={!hide.includes(p)} onClick={() => flip(p)}>
                  {words.parts[p]}
                </button>
              ))}
            </div>
          ) : null}
        </header>
      }
    >
      {view.kind === "html" ? <article key="paper" id="rd-article" ref={sheet} className="rd-article ax" aria-labelledby="lesson-title" data-hide={hide.join(" ")} data-huge={view.paper.nodes.length > 600 || undefined} onClick={press} /> : null}
      {view.kind === "pdf" ? (
        <article key="pdf" id="rd-article" ref={sheet} className="rd-article ax-pdf" aria-labelledby="lesson-title" onClick={press}>
          <PdfPages pdf={view.pdf} onLaid={resume} onPage={(_, page) => paint(page)} />
        </article>
      ) : null}
      {view.kind === "loading" ? <p className="ax-wait">{words.opening}</p> : null}
      {view.kind === "fail" ? (
        <div className="ax-wait">
          <p>{words.failed}</p>
          <a className="go" href={abs}>
            {words.atArxiv}
          </a>
        </div>
      ) : null}
      {view.kind === "html" || view.kind === "pdf" ? (
        <div className="rd-end">
          <p>
            {words.from} {paper?.licence ? `${fill(words.licence, { name: paper.licence })}. ` : ""}
            <a href={abs}>{words.atArxiv}</a>.
          </p>
        </div>
      ) : null}
    </Frame>
  );
}
