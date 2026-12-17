"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { setDone } from "@/components/learn/progress";
import Bar, { Top } from "./Bar";
import Dock from "./Dock";
import Ruler, { glide, room, type RulerHandle } from "./Ruler";
import { play, setMuted, store, wakeOnInput } from "./sound";
import { DEFAULT_SIZE, LARGE_SIZE, type ReaderData } from "./types";

// The chapter reader: every lesson page, under the site's menu bar. The lesson (the <article>) and the course rail are
// rendered on the server and passed in; this adds the lesson's bars and their settings, the ruler, the margin
// definitions, the enlarged figures and the sounds around them. Once the lesson's path has scrolled away the course
// rail's title turns into it (.far); once the title has, the site's bar steps back (html.rd-in) and the lesson's reading
// bar takes its place. Layouts: 1024px and up (course rail | lesson | ruler),
// 640-1023px (the course in a drawer), under 640px (no card, sections from a dock at the bottom). styles/reader.css
// holds every size and colour, the five reading sizes included.

const KEYS = ".rd-btn, .rd-dock button, .rd .ctl button, .rd-exit";
const HEAD = 60; // the menu bar's height (--spacing-header)

type Props = { data: ReaderData; sidebar: ReactNode; style?: CSSProperties; children: ReactNode };

export default function Reader({ data, sidebar, style, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const ruler = useRef<RulerHandle>(null);
  const note = useRef<HTMLParagraphElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const cap = useRef<HTMLParagraphElement>(null);
  const [menu, setMenu] = useState(false);
  const [secs, setSecs] = useState(false);
  const [read, setRead] = useState(false);
  const [mute, setMute] = useState(false);
  const [big, setBig] = useState(false);
  const [tools, setTools] = useState(false);
  const [far, setFar] = useState(false); // the lesson's path has scrolled away
  const [moved, setMoved] = useState(false); // scrolled at all: the first arrow can go back to the top
  const [inside, setInside] = useState(false); // reading: the lesson's title has scrolled away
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
      if (gap >= 200) {
        const w = Math.min(308, gap - 48);
        n.style.cssText = `left:${c.right + 24}px;width:${w}px;top:0`;
        n.style.top = `${Math.max(8, Math.min(innerHeight - n.offsetHeight - 8, r.top - 6))}px`;
        setAway(true);
      } else {
        const w = Math.min(290, innerWidth - 32);
        n.style.cssText = `width:${w}px;left:${Math.max(16, Math.min(innerWidth - w - 16, r.left))}px;top:0`;
        const below = r.bottom + 10;
        n.style.top = `${below + n.offsetHeight < innerHeight - 8 ? below : r.top - n.offsetHeight - 10}px`;
      }
      n.setAttribute("role", "tooltip");
      n.classList.add("on");
    },
    [article, hideNote],
  );

  useEffect(() => {
    const a = article();
    if (!a) return;
    const dfns = [...a.querySelectorAll<HTMLElement>("dfn[data-d]")];
    const undo = dfns.map((d) => {
      const on = () => showNote(d);
      for (const k of ["mouseenter", "focus", "click"]) d.addEventListener(k, on);
      for (const k of ["mouseleave", "blur"]) d.addEventListener(k, hideNote);
      return () => {
        for (const k of ["mouseenter", "focus", "click"]) d.removeEventListener(k, on);
        for (const k of ["mouseleave", "blur"]) d.removeEventListener(k, hideNote);
      };
    });
    return () => undo.forEach((u) => u());
  }, [article, showNote, hideNote]);

  /* ---------- enlarged figures ---------- */
  useEffect(() => {
    const a = article();
    const box = dialog.current;
    const s = sheet.current;
    const c = cap.current;
    if (!a || !box || !s || !c) return;
    const figs = () => [...a.querySelectorAll<HTMLElement>("figure.rd-fig")];
    const openFig = (pic: HTMLElement) => {
      if (box.open) return;
      const fig = pic.closest<HTMLElement>("figure.rd-fig");
      if (!fig) return;
      const n = figs().indexOf(fig) + 1;
      s.className = pic.classList.contains("hero") ? "rd-sheet hero" : "rd-sheet";
      s.replaceChildren(...[...pic.children].map((x) => x.cloneNode(true)));
      s.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
      const i = document.createElement("i");
      i.textContent = `fig. ${n}`;
      c.replaceChildren(i, " - ", fig.dataset.cap ?? "");
      box.showModal();
      play("pop");
    };
    const pics = [...a.querySelectorAll<HTMLElement>(".rd-fig .pic")];
    const undo = pics.map((p) => {
      const click = () => openFig(p);
      const key = (e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openFig(p);
        }
      };
      p.addEventListener("click", click);
      p.addEventListener("keydown", key);
      return () => {
        p.removeEventListener("click", click);
        p.removeEventListener("keydown", key);
      };
    });
    return () => undo.forEach((u) => u());
  }, [article]);

  const closeFig = useCallback(() => {
    const box = dialog.current;
    if (box?.open) {
      box.close();
      play("pop");
    }
  }, []);

  /* ---------- sounds, keys and scrolling ---------- */
  useEffect(() => {
    const unwake = wakeOnInput();
    const hit = (e: Event) => (e.target as Element | null)?.closest?.(KEYS);
    const down = (e: PointerEvent) => hit(e) && play("down");
    const up = (e: PointerEvent) => hit(e) && play("up");
    const click = (e: MouseEvent) => {
      if (!e.detail && hit(e)) play("down");
    };
    let last = 0;
    let done = false;
    let raf = 0;
    const where = () => {
      raf = 0;
      const a = article();
      if (!a) return;
      const head = a.querySelector("header");
      const on = !!head && head.getBoundingClientRect().bottom < HEAD;
      const bar = root.current?.querySelector(".rd-bar");
      setFar(!!bar && bar.getBoundingClientRect().bottom < HEAD);
      setMoved(scrollY > 4);
      setInside(on);
      document.documentElement.classList.toggle("rd-in", on);
      const hs = [...a.querySelectorAll<HTMLElement>("h2")];
      let at = -1;
      hs.forEach((h, i) => {
        if (h.getBoundingClientRect().top < HEAD + 96) at = i;
      });
      setSec((o) => (o.at === at && o.total === hs.length ? o : { at, total: hs.length }));
    };
    where();
    const scroll = () => {
      if (!raf) raf = requestAnimationFrame(where);
      hideNote();
      const t = performance.now();
      if (t - last > 350) play("paper");
      last = t;
      if (!done && scrollY / room() > 0.98) {
        done = true;
        setDone(data.current, true);
      }
    };
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    addEventListener("click", click);
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("resize", scroll);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("rd-in");
      removeEventListener("resize", scroll);
      unwake();
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      removeEventListener("click", click);
      removeEventListener("scroll", scroll);
    };
  }, [data.current, hideNote, article]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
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
    store.set("mute", on ? "1" : "0");
  }, []);
  useEffect(() => {
    pickMute(store.get("mute") === "1");
    // "big" is the key the reader used before the sizes had numbers
    const saved = store.get("size") ?? (store.get("big") === "1" ? String(LARGE_SIZE) : null);
    if (saved && Number(saved) > DEFAULT_SIZE) resize(true);
  }, [resize, pickMute]);

  const step = useCallback(
    (by: -1 | 1) => {
      const hs = [...(article()?.querySelectorAll<HTMLElement>("h2") ?? [])];
      play("click");
      // back: first to the start of the section you're in, if you're past it
      const here = hs[sec.at];
      if (by < 0 && here && here.getBoundingClientRect().top < HEAD) return glide(here.getBoundingClientRect().top + scrollY - 72);
      const to = sec.at + by;
      if (to < 0) return glide(0);
      const h = hs[Math.min(hs.length - 1, to)];
      if (h) glide(h.getBoundingClientRect().top + scrollY - 72);
    },
    [article, sec.at],
  );

  const controls = {
    data,
    menu,
    tools,
    read,
    big,
    mute,
    canPrev: moved,
    canNext: sec.at < sec.total - 1,
    onMenu: () => {
      setMenu(true);
      play("slide");
    },
    onStep: step,
    onGear: () => setTools((t) => !t),
    onRead: () => setRead((r) => !r),
    onSound: () => pickMute(!mute),
    onSize: () => {
      resize(!big);
      store.set("size", String(big ? DEFAULT_SIZE : LARGE_SIZE));
    },
  };

  const cls = ["rd", menu && "menu", secs && "secs", read && "read", mute && "mute", far && "far", inside && "in"].filter(Boolean).join(" ");

  return (
    <div ref={root} className={cls} style={style} data-size={big ? LARGE_SIZE : DEFAULT_SIZE}>
      <Top {...controls} shown={inside} />
      <div className="rd-grid">
        {/* the course beside the lesson; a drawer from the bar under 1024px. Choosing a lesson closes the drawer. */}
        <aside
          id="rd-toc"
          className="rd-toc"
          aria-label="Course"
          onClick={(e) => {
            if (!(e.target as Element).closest("a")) return;
            play("click");
            shut();
          }}
        >
          {sidebar}
        </aside>
        <main id="main" className="rd-main">
          <Bar {...controls} />
          {children}
        </main>
      </div>
      <div
        className="rd-veil"
        aria-hidden="true"
        onClick={() => {
          if (menu) play("slide");
          shut();
        }}
      />
      <dialog
        ref={dialog}
        className="rd-box"
        aria-label="Enlarged figure"
        onCancel={(e) => {
          e.preventDefault();
          closeFig();
        }}
        onClick={(e) => {
          if (!(e.target as Element).closest(".rd-sheet")) closeFig();
        }}
      >
        <button type="button" className="rd-exit" onClick={closeFig}>
          Exit
        </button>
        <div ref={sheet} className="rd-sheet" />
        <p ref={cap} className="rd-cap" />
      </dialog>
      <Ruler ref={ruler} article={article} away={away} onJump={() => setSecs(false)} />
      {/* a tooltip only while it holds a definition */}
      <p ref={note} id="rd-note" className="rd-note" />
      <Dock
        shown={inside}
        at={sec.at}
        total={sec.total}
        onStep={step}
        onList={() => {
          setSecs(true);
          requestAnimationFrame(() => ruler.current?.build());
          play("click");
        }}
      />
    </div>
  );
}
