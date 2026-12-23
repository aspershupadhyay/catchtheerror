"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

// Rest on a lesson in a contents list for a moment and its picture comes up on a card, with the page blurred behind it. Move
// straight on to another lesson and the card swaps at once; leave the list, and the next one waits again. For a mouse only:
// a finger or a keyboard gets the plain list, which says the same thing.
//
// Put a list inside <Peek> and give each lesson's link data-peek (its slug), data-name and data-n (what's under the picture).

const WAIT = 950; // ms resting on a lesson before the first card
const GRACE = 300; // ms between lessons that still count as moving straight on
const CARD = { w: 336, h: 232 };
const GAP = 22;

/** each picture is fetched once, as soon as the mouse reaches its row, so it's there before the wait is over */
const art = new Map<string, Promise<string>>();
const draw = (slug: string) => {
  let p = art.get(slug);
  if (!p) {
    p = fetch(`/pictures/${slug}.svg`).then((r) => (r.ok ? r.text() : ""), () => "");
    art.set(slug, p);
  }
  return p;
};

type Card = { slug: string; name: string; n: string; svg: string; x: number; y: number };

export default function Peek({ children, className }: { children: ReactNode; className?: string }) {
  const [card, setCard] = useState<Card | null>(null);
  const over = useRef<HTMLElement | null>(null);
  const wait = useRef(0);
  const cool = useRef(0);
  const warm = useRef(false);

  const shut = useCallback(() => {
    clearTimeout(wait.current);
    over.current?.classList.remove("hot");
    over.current = null;
    setCard(null);
  }, []);

  const show = useCallback(async (el: HTMLElement) => {
    const { peek = "", name = "", n = "" } = el.dataset;
    const svg = await draw(peek);
    if (over.current !== el || !svg) return;
    warm.current = true;
    const r = (el.closest("li") ?? el).getBoundingClientRect();
    const right = innerWidth - r.right >= CARD.w + GAP + 12;
    const left = r.left >= CARD.w + GAP + 12;
    const x = right ? r.right + GAP : left ? r.left - CARD.w - GAP : Math.max(12, Math.min(innerWidth - CARD.w - 12, r.left));
    const beside = r.top + r.height / 2 - CARD.h / 2;
    const y = right || left ? Math.max(12, Math.min(innerHeight - CARD.h - 12, beside)) : r.bottom + CARD.h + 20 < innerHeight ? r.bottom + 10 : r.top - CARD.h - 10;
    el.closest("li")?.classList.add("hot");
    over.current = el;
    setCard({ slug: peek, name, n, svg, x, y });
  }, []);

  useEffect(() => {
    addEventListener("scroll", shut, { passive: true });
    return () => {
      removeEventListener("scroll", shut);
      clearTimeout(wait.current);
      clearTimeout(cool.current);
    };
  }, [shut]);

  const leave = () => {
    if (!over.current) return;
    over.current.closest("li")?.classList.remove("hot");
    shut();
    clearTimeout(cool.current);
    cool.current = window.setTimeout(() => (warm.current = false), GRACE);
  };
  return (
    <div
      className={className}
      data-peeking={card ? "" : undefined}
      onPointerOver={(e) => {
        if (e.pointerType !== "mouse" || !matchMedia("(hover: hover) and (min-width: 640px)").matches) return;
        const el = (e.target as Element).closest<HTMLElement>("li")?.querySelector<HTMLElement>("[data-peek]") ?? null;
        if (el === over.current) return;
        leave();
        if (!el?.dataset.peek) return;
        over.current = el;
        clearTimeout(cool.current);
        void draw(el.dataset.peek);
        if (warm.current) void show(el);
        else wait.current = window.setTimeout(() => void show(el), WAIT);
      }}
      onPointerLeave={leave}
      onClick={leave}
    >
      <div className="peek-veil" aria-hidden="true" />
      {children}
      {card ? (
        <figure key={card.slug} className="peek" aria-hidden="true" style={{ left: card.x, top: card.y }}>
          <figcaption>{card.name}</figcaption>
          <div dangerouslySetInnerHTML={{ __html: card.svg }} />
          <p>{card.n}</p>
        </figure>
      ) : null}
    </div>
  );
}
