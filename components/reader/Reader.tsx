"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { setDone } from "@/components/learn/progress";
import Bar, { Top } from "./Bar";
import Dock from "./Dock";
import Lightbox from "./Lightbox";
import Ruler, { glide, headings, room, type RulerHandle } from "./Ruler";
import { isMuted, play, setMuted, store } from "./sound";
import { DEFAULT_SIZE, LARGE_SIZE, type ReaderData } from "./types";

// The lesson reader. The page renders the lesson and the course beside it on the server and passes them in; this adds the bars
// and their settings, the ruler, the definitions, the enlarged figures and the sounds. Once the title has scrolled away the
// lesson's own bar (Top) stays at the top. Layouts: from 1180px the lesson is a sheet in the middle of the window, with the course
// down the left edge and the sections down the right one, and the bar is always there. Under that the course is a drawer, and
// under 640px the sections are in a dock at the bottom. Reading mode takes both sides away and moves nothing. styles/reader.css
// holds every size and colour, the
// reading sizes included.

/** what answers a tap with a note: the controls inside a drawing */
const TAPS = ".rd-article .fig button:not(.open)";
const HEAD = 60; // the reading bar's height (--rd-bar)
const OVER = 81; // the room over the bar before you scroll, on a wide window (--rd-over)

type Props = {
  data: ReaderData;
  /** the lesson's title, over its text */
  head: ReactNode;
  sidebar: ReactNode;
  children: ReactNode;
  /** buttons beside the gear, and what stands beside or over the page: a paper's notes */
  extra?: ReactNode;
  side?: ReactNode;
  /** something is open in the right margin, where the ruler is */
  covered?: boolean;
};

/** a word with its meaning, or a link that says where it goes */
const NOTED = "dfn[data-d], a[data-d]";

export default function Reader({ data, head, sidebar, children, extra, side, covered }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const ruler = useRef<RulerHandle>(null);
  const note = useRef<HTMLParagraphElement>(null);
  const [menu, setMenu] = useState(false);
  const [secs, setSecs] = useState(false);
  const [read, setRead] = useState(false);
  const [mute, setMute] = useState(false);
  const [big, setBig] = useState(false);
  const [tools, setTools] = useState(false);
  const [stuck, setStuck] = useState(false); // the bar has left its place over the sheet and is holding on to the top of the window
  const [inside, setInside] = useState(false); // reading: the title has scrolled away
  const [wide, setWide] = useState(false); // room for the course and the sections on either side: the bar is always there
  const [sec, setSec] = useState({ at: -1, total: 0 });
  const [away, setAway] = useState(false);

  const article = useCallback(() => root.current?.querySelector<HTMLElement>(".rd-article") ?? null, []);
  const shut = useCallback(() => {
    setMenu(false);
    setSecs(false);
  }, []);

  /* ---------- margin definitions ---------- */
  const open = useRef<HTMLElement | null>(null);
  const hideNote = useCallback(() => {
    const d = open.current;
    if (!d) return;
    d.classList.remove("open");
    d.removeAttribute("aria-describedby");
    open.current = null;
    note.current?.classList.remove("on");
    note.current?.removeAttribute("role");
    setAway(false);
  }, []);
  const showNote = useCallback(
    (d: HTMLElement) => {
      const n = note.current;
      const a = article();
      if (!n || !a) return;
      hideNote();
      open.current = d;
      d.classList.add("open");
      d.setAttribute("aria-describedby", "rd-note");
      const t = d.dataset.t || d.textContent || "";
      const b = document.createElement("b");
      b.textContent = t.charAt(0).toUpperCase() + t.slice(1);
      n.replaceChildren(b, " - ", d.dataset.d ?? "");
      const r = d.getClientRects()[0] ?? d.getBoundingClientRect();
      const c = a.getBoundingClientRect();
      const gap = innerWidth - c.right;
      const edge = root.current!.querySelector(".rd-page")!.getBoundingClientRect().right;
      const side = innerWidth - edge >= 180; // room beside the sheet: a note in the margin, in the ruler's place
      n.classList.toggle("side", side);
      if (side) {
        n.style.cssText = `left:${edge + 24}px;width:${Math.min(280, innerWidth - edge - 48)}px;top:0`;
        n.style.top = `${Math.max(8, Math.min(innerHeight - n.offsetHeight - 8, r.top - 2))}px`;
        setAway(true);
      } else if (gap >= 200) {
        const w = Math.min(308, gap - 48);
        n.style.cssText = `left:${c.right + 24}px;width:${w}px;top:0`;
        n.style.top = `${Math.max(8, Math.min(innerHeight - n.offsetHeight - 8, r.top - 6))}px`;
        setAway(true);
      } else {
        const w = Math.min(290, innerWidth - 32);
        n.style.cssText = `width:${w}px;left:${Math.max(16, Math.min(innerWidth - w - 16, r.left))}px;top:0`;
        const below = d.getBoundingClientRect().bottom + 10; // under its last line, if it breaks over two
        n.style.top = `${below + n.offsetHeight < innerHeight - 8 ? below : r.top - n.offsetHeight - 10}px`;
      }
      n.setAttribute("role", "tooltip");
      n.classList.add("on");
    },
    [article, hideNote],
  );

  // one set of listeners for the page, so a paper that arrives after the frame has them too
  useEffect(() => {
    const a = root.current;
    if (!a) return;
    const noted = (e: Event) => (e.target as Element | null)?.closest?.<HTMLElement>(NOTED) ?? null;
    // pointing is for a mouse: after a tap a browser says the "mouse" has left, and the note would be gone before it's read
    const over = (e: PointerEvent) => {
      const d = noted(e);
      if (d && e.pointerType === "mouse" && !d.contains(e.relatedTarget as Node | null)) showNote(d);
    };
    const out = (e: PointerEvent) => {
      const d = noted(e);
      if (d && e.pointerType === "mouse" && !d.contains(e.relatedTarget as Node | null)) hideNote();
    };
    const on = (e: Event) => {
      const d = noted(e);
      // a link that's followed by the press goes where it's going: its note is for pointing at it
      if (d && !(e.type === "click" && d.hasAttribute("href"))) showNote(d);
    };
    const off = (e: Event) => noted(e) && hideNote();
    a.addEventListener("pointerover", over);
    a.addEventListener("pointerout", out);
    a.addEventListener("focusin", on);
    a.addEventListener("click", on);
    a.addEventListener("focusout", off);
    return () => {
      a.removeEventListener("pointerover", over);
      a.removeEventListener("pointerout", out);
      a.removeEventListener("focusin", on);
      a.removeEventListener("click", on);
      a.removeEventListener("focusout", off);
    };
  }, [showNote, hideNote]);

  /* ---------- sounds, keys and scrolling ---------- */
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.(TAPS)) play("tap");
    };
    let done = false;
    let raf = 0;
    const where = () => {
      raf = 0;
      const a = article();
      if (!a) return;
      const title = root.current?.querySelector(".rd-head h1");
      setStuck(scrollY > OVER);
      const on = !!title && title.getBoundingClientRect().bottom < HEAD;
      setInside(on);
      const hs = headings(a);
      let at = -1;
      hs.forEach((h, i) => {
        if (h.getBoundingClientRect().top < HEAD + 96) at = i;
      });
      setSec((o) => (o.at === at && o.total === hs.length ? o : { at, total: hs.length }));
    };
    where();
    // the page grows after the frame is up (a paper arrives, a fold opens), and the count of sections with it
    const grown = new ResizeObserver(() => (raf ||= requestAnimationFrame(where)));
    const sheet = root.current?.querySelector(".rd-page");
    if (sheet) grown.observe(sheet);
    const scroll = () => {
      if (!raf) raf = requestAnimationFrame(where);
      hideNote();
      if (!done && !data.paper && scrollY / room() > 0.98) {
        done = true;
        setDone(data.current, true);
      }
    };
    addEventListener("click", click);
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("resize", scroll);
    return () => {
      cancelAnimationFrame(raf);
      grown.disconnect();
      removeEventListener("resize", scroll);
      removeEventListener("click", click);
      removeEventListener("scroll", scroll);
    };
  }, [data.current, data.paper, hideNote, article]);

  useEffect(() => {
    const room = matchMedia("(width >= 1180px)");
    const look = () => setWide(room.matches);
    look();
    room.addEventListener("change", look);
    return () => room.removeEventListener("change", look);
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      // with a picture or the search open, Escape is theirs
      if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
      setRead(false);
      setTools(false);
      shut();
      hideNote();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [shut, hideNote]);

  /* ---------- saved choices: text size and sound ---------- */
  // a new size keeps your place: the same fraction of the lesson stays at the top
  const resize = useCallback((on: boolean) => {
    const p = scrollY / room();
    setBig(on);
    requestAnimationFrame(() => {
      ruler.current?.build();
      scrollTo(0, p * room());
    });
  }, []);
  const pickMute = useCallback((on: boolean) => {
    setMute(on);
    setMuted(on);
  }, []);
  useEffect(() => {
    pickMute(isMuted());
    // not the older keys, "size" and "big": the page was drawn a fifth bigger every time one of those was still switched on
    const saved = store.get("text");
    if (saved && Number(saved) > DEFAULT_SIZE) resize(true);
  }, [resize, pickMute]);

  const aim = useRef<{ at: number; until: number } | null>(null); // the section the arrows are on their way to
  const step = useCallback(
    (by: -1 | 1) => {
      const hs = headings(article());
      const go = (to: number) => {
        aim.current = { at: to, until: performance.now() + 800 };
        glide(to < 0 ? 0 : hs[to].getBoundingClientRect().top + scrollY - 72);
      };
      // pressed again while the page is still gliding: carry on from where it's going, not from where it happens to be
      const going = aim.current && performance.now() < aim.current.until ? aim.current.at : null;
      // back: first to the start of the section you're in, if you're past it
      if (going === null && by < 0 && hs[sec.at] && hs[sec.at].getBoundingClientRect().top < HEAD) return go(sec.at);
      if (hs.length) go(Math.max(-1, Math.min(hs.length - 1, (going ?? sec.at) + by)));
    },
    [article, sec.at],
  );

  const controls = {
    data,
    extra,
    menu,
    tools,
    read,
    big,
    mute,
    onMenu: () => {
      setMenu(true);
      play("open");
    },
    onGear: () => setTools((t) => !t),
    onRead: () => setRead((r) => !r),
    onSound: () => {
      pickMute(!mute);
      if (mute) play("done"); // so you hear what you turned on
    },
    onSize: () => {
      resize(!big);
      store.set("text", String(big ? DEFAULT_SIZE : LARGE_SIZE));
    },
  };

  const cls = ["rd", data.paper && "paper", menu && "menu", secs && "secs", read && "read", mute && "mute", inside && "in", stuck && "stuck"].filter(Boolean).join(" ");

  return (
    <div ref={root} className={cls} data-size={big ? LARGE_SIZE : DEFAULT_SIZE}>
      <Top {...controls} shown={inside || wide} />
      <main id="main">
        {/* the course beside the lesson; a drawer from the bar where there's no room for it. Choosing a lesson closes the drawer. */}
        <div
          id="rd-toc"
          className="rd-toc"
          onClick={(e) => {
            if (!(e.target as Element).closest("a")) return;
            shut();
          }}
        >
          {sidebar}
        </div>
        <div className="rd-page">
          <Bar {...controls} />
          {head}
          {children}
        </div>
      </main>
      <div
        className="rd-veil"
        aria-hidden="true"
        onClick={() => {
          if (menu) play("close");
          shut();
        }}
      />
      <Lightbox root={root} lesson={data.current} />
      <Ruler ref={ruler} article={article} away={away || !!covered} onJump={() => setSecs(false)} />
      {/* a tooltip only while it holds a definition */}
      <p ref={note} id="rd-note" className="rd-note" />
      {side}
      <Dock
        shown={inside}
        at={sec.at}
        total={sec.total}
        onStep={step}
        onList={() => {
          setSecs(true);
          requestAnimationFrame(() => ruler.current?.build());
        }}
      />
    </div>
  );
}
