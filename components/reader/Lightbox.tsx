"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { play } from "./sound";

// A picture, opened. It grows out of its place in the page onto a big white sheet, everything else blurs, and its words are typed
// under it. Closing puts it back where it came from. It rises in pitch as it opens and falls as it closes. Every drawing, picture,
// photo and chart in a lesson opens. One with nothing in it to press is a button all over, and a copy of it goes on the sheet. One
// you can play with is moved there itself, so it works the same, big, and is put back as you left it.

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const PRESS = "button:not(.open), input, select, textarea, a, label, summary, [role=slider]";
const ART = "svg, img, .plot"; // the part of a chart you can play with that opens it: the drawing, not the controls

/** what can be opened, in the order it's on the page */
const pictures = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>(".drawing, .rd-fig, .rd-article .fig")].filter((f) => !f.closest("dialog") && !f.parentElement?.closest(".fig"));

/** its code has arrived and it answers: until then it's a picture, and is opened like one */
const running = (f: Element) => Object.keys(f).some((k) => k.startsWith("__react"));

/** the words to type: a drawing's own sentence, or a chart's caption, or as many whole sentences of a long one as fit under the sheet */
function wordsOf(f: HTMLElement) {
  const all = f.dataset.cap || [...(f.querySelector("figcaption")?.childNodes ?? [])].map((x) => x.textContent).join(" ") || f.querySelector(".fig-name")?.textContent || f.getAttribute("aria-label") || "";
  const words = all.replace(/\s+/g, " ").trim();
  if (words.length <= 190) return words;
  // a new sentence starts with a capital, so “no. 15” isn't the end of one
  let [some, ...rest] = words.split(/(?<=[.!?]["”]?)\s+(?=[“"]?\p{Lu})/u);
  for (; rest.length && some.length + rest[0].length < 190; rest = rest.slice(1)) some += ` ${rest[0]}`;
  return some;
}

/** what decides how a chart is laid out on the page: how wide it is there, and the size of its words */
const sizeOf = (f: HTMLElement) => ({ was: `${f.getBoundingClientRect().width}px`, words: getComputedStyle(f).getPropertyValue("--rd-fs") });

/** A chart, opened, is the one on the page and only bigger. It's laid out at the size it had there and then scaled in one piece, so no
 *  dot, line or label can change its place. One that would come out too small to read is left as it is, to scroll. */
function fit(sheet: HTMLElement, size: ReturnType<typeof sizeOf>) {
  const f = sheet.querySelector<HTMLElement>(":scope > .fig");
  for (const a of ["data-long", "data-side"]) sheet.removeAttribute(a);
  if (!f) return;
  unfit(f);
  f.style.setProperty("--was", size.was);
  f.style.setProperty("--rd-fs", size.words);
  const { paddingTop, paddingBottom, paddingLeft, paddingRight } = getComputedStyle(sheet);
  const room = () => [(sheet.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)) / f.offsetWidth, (sheet.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom)) / f.offsetHeight];
  let [wide, tall] = room();
  // a graph with controls has them beside it, if it comes out bigger that way
  if (f.querySelector(":scope > .plot") && f.querySelector(PRESS)) {
    sheet.toggleAttribute("data-side", true);
    const [w, t] = room();
    if (Math.min(w, t) > Math.min(wide, tall)) [wide, tall] = [w, t];
    else sheet.toggleAttribute("data-side", false);
  }
  if (tall < 0.8 && wide >= 0.98) sheet.toggleAttribute("data-long", true);
  else f.style.scale = String(Math.min(wide, tall, 2.2));
}

/** and as it was, for going back to its place */
function unfit(f: HTMLElement) {
  for (const p of ["--was", "--rd-fs", "scale"]) f.style.removeProperty(p);
}

/** moves it, and where the browser can, without starting its animations again */
function move(what: HTMLElement, into: HTMLElement, before: Node | null) {
  const to = into as HTMLElement & { moveBefore?: (n: Node, b: Node | null) => void };
  if (to.moveBefore) to.moveBefore(what, before);
  else to.insertBefore(what, before);
}

export default function Lightbox({ root, lesson }: { root: RefObject<HTMLElement | null>; lesson: string }) {
  const box = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const cap = useRef<HTMLParagraphElement>(null);
  const from = useRef<HTMLElement | null>(null);
  const typing = useRef(0);
  /** a chart that has been moved to the sheet, and what keeps its place on the page */
  const out = useRef<{ fig: HTMLElement; hole: HTMLElement } | null>(null);

  /** the sheet, moved and shrunk to where the picture is on the page */
  const home = useCallback(() => {
    const a = from.current?.getBoundingClientRect();
    const b = sheet.current?.getBoundingClientRect();
    if (!a || !b || !b.width) return "scale(.9)";
    const s = Math.max(0.12, Math.min(1, a.width / b.width));
    return `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${s})`;
  }, []);

  /** the words, a letter at a time. The rest of them are there and invisible, so nothing moves as they come */
  const type = useCallback((name: string, words: string) => {
    const p = cap.current;
    if (!p) return;
    const no = document.createElement("i");
    no.textContent = name;
    const [shown, rest] = [document.createElement("span"), document.createElement("span")];
    rest.className = "rest";
    p.replaceChildren(no, words ? " - " : "", shown, rest);
    cancelAnimationFrame(typing.current);
    if (calm()) {
      shown.textContent = words;
      return;
    }
    rest.textContent = words;
    const start = performance.now() + 280;
    const each = Math.min(22, 1500 / Math.max(1, words.length));
    const tick = (now: number) => {
      const k = Math.max(0, Math.min(words.length, Math.floor((now - start) / each)));
      shown.textContent = words.slice(0, k);
      rest.textContent = words.slice(k);
      p.toggleAttribute("data-typing", k < words.length);
      if (k < words.length) typing.current = requestAnimationFrame(tick);
    };
    typing.current = requestAnimationFrame(tick);
  }, []);

  const open = useCallback(
    (f: HTMLElement, n: number) => {
      const [b, s] = [box.current, sheet.current];
      if (!b || !s || b.open) return;
      from.current = f;
      const size = sizeOf(f);
      if (f.querySelector(PRESS) && running(f)) {
        const hole = document.createElement("div");
        const { marginTop, marginBottom } = getComputedStyle(f);
        hole.style.cssText = `height:${f.offsetHeight}px;margin-block:${marginTop} ${marginBottom}`;
        f.before(hole);
        s.replaceChildren();
        // the sheet has to be in the page, and showing, before anything moves there
        b.showModal();
        move(f, s, null);
        out.current = { fig: f, hole };
        from.current = hole;
      } else {
        const pic = (f.querySelector<HTMLElement>(".pic") ?? f).cloneNode(true) as HTMLElement;
        pic.querySelectorAll("button.open").forEach((x) => x.remove());
        for (const x of [pic, ...pic.querySelectorAll("[id]")]) x.removeAttribute("id");
        s.classList.remove("ax-zoom");
        s.replaceChildren(pic);
        b.showModal();
      }
      fit(s, size);
      s.scrollTop = 0;
      const words = wordsOf(f);
      // a paper's figures keep the numbers its words call them by
      const name = f.dataset.no ?? `fig. ${n}`;
      b.setAttribute("aria-label", `${f.dataset.no ?? `Figure ${n}`}. ${words}`);
      play("grow");
      type(name, words);
      if (!calm()) s.animate([{ transform: home(), opacity: 0.2 }, { opacity: 1, offset: 0.35 }, { transform: "none", opacity: 1 }], { duration: 460, easing: "cubic-bezier(.2, 1.12, .32, 1)" });
    },
    [home, type],
  );

  /** a chart that was moved, back in its place */
  const putBack = useCallback(() => {
    if (!out.current) return;
    const { fig, hole } = out.current;
    out.current = null;
    move(fig, hole.parentElement!, hole);
    hole.remove();
    unfit(fig);
    fig.querySelector<HTMLElement>("button.open")?.focus({ preventScroll: true });
  }, []);

  const close = useCallback(() => {
    const [b, s] = [box.current, sheet.current];
    if (!b?.open || !s || b.dataset.closing !== undefined) return;
    cancelAnimationFrame(typing.current);
    play("shrink");
    const end = () => {
      delete b.dataset.closing;
      b.close();
      putBack();
    };
    if (calm()) return end();
    b.dataset.closing = "";
    const back = s.animate([{ transform: "none", opacity: 1 }, { opacity: 0.9, offset: 0.6 }, { transform: home(), opacity: 0 }], { duration: 270, easing: "cubic-bezier(.5, 0, .8, .4)", fill: "forwards" });
    back.finished.catch(() => null).then(() => {
      end();
      back.cancel();
    });
  }, [home, putBack]);

  // one listener for the whole lesson: a chart you can play with may get its code after this has started
  useEffect(() => {
    const r = root.current;
    if (!r) return;
    const press = (e: Event) => {
      const at = e.target as Element;
      const button = at.closest("button.open");
      if (!button && (!at.closest(ART) || at.closest(PRESS))) return;
      const all = pictures(r);
      const n = all.findIndex((f) => f.contains(at));
      if (n < 0 || (!button && !all[n].matches(".fig"))) return;
      open(all[n], n + 1);
    };
    r.addEventListener("click", press);
    // a phone turned round, or a window made smaller, with a chart open: it's fitted again, to the size it would have on the page now
    const again = () => {
      if (box.current?.open && sheet.current && from.current) fit(sheet.current, sizeOf(from.current));
    };
    addEventListener("resize", again);
    // going back in the browser with a chart on the sheet: it has to be in its place if the page is kept
    const leave = () => {
      if (!box.current?.open) return;
      box.current.close();
      putBack();
    };
    addEventListener("pagehide", leave);
    addEventListener("cte:leave", leave); // to another page without loading it (components/navigator.ts)
    return () => {
      r.removeEventListener("click", press);
      removeEventListener("pagehide", leave);
      removeEventListener("cte:leave", leave);
      removeEventListener("resize", again);
      cancelAnimationFrame(typing.current);
    };
  }, [root, lesson, open, putBack]);

  return (
    <dialog
      ref={box}
      className="rd-box"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        const at = e.target as Element;
        if (!at.closest(".rd-open")) close();
        // a paper's figure is often dense: a press on it comes closer, to move about in, and another goes back
        else if (at.closest(".ax-pic img, .ax-pic svg.ltx_picture")) sheet.current?.classList.toggle("ax-zoom");
      }}
    >
      <button type="button" className="rd-exit" onClick={close}>
        Exit
      </button>
      <div ref={sheet} className="rd-open" />
      <p ref={cap} className="rd-cap" aria-hidden="true" />
    </dialog>
  );
}
