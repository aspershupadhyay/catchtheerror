"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import Switch from "@/components/learn/Switch";

// A course's contents, hanging from its book. A line drops from the bottom of the cover, splits across the parts on
// wide screens (or turns down a single rail on narrow ones), and every lesson is a row on that rail: number, title,
// dotted leader, minutes. The lit line, in the course's own colour, is the reader's path: from the book to the lesson
// to start with, or to whichever lesson they point at. List shows the rows; Map shows the same tree as cards, each
// with its lesson's book, and the card you point at opens the question it answers.

export type TocRow = {
  key: string;
  code: string;
  title: string;
  question: string;
  minutes?: number;
  href?: string;
  /** the lesson's book, drawn on the server; planned lessons have none yet */
  cover?: ReactNode;
};
export type TocPart = { n: number; title: string; blurb: string; rows: TocRow[] };

type View = "list" | "map";
/** whether a piece of line is on the path, on wide screens (the parts side by side) and on narrow ones (one rail) */
type Lit = { lg: boolean; sm: boolean };

const GAP = 48; // px between the parts on wide screens; the bus below the book is worked out from it
const ON = "bg-tone-vivid";
const OFF = "bg-line-2";

function tint({ lg, sm }: Lit) {
  if (lg && sm) return ON;
  if (lg) return `${OFF} lg:bg-tone-vivid`;
  if (sm) return `${ON} lg:bg-line-2`;
  return OFF;
}

function Rail({ lit, className, style }: { lit: Lit; className: string; style?: CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute left-[11px] w-0.5 origin-top transition-colors duration-200 motion-safe:animate-grow-y ${tint(lit)} ${className}`}
      style={style}
    />
  );
}

export default function CourseContents({
  parts,
  start,
  book,
  factsA,
  factsB,
}: {
  parts: TocPart[];
  /** the key of the lesson to start with; none while the course has nothing written */
  start?: string;
  book: ReactNode;
  factsA: ReactNode;
  factsB: ReactNode;
}) {
  const [view, setView] = useState<View>("list");
  const [hover, setHover] = useState<string | null>(null);

  // #map opens the map, so it can be linked to
  useEffect(() => {
    if (window.location.hash === "#map") setView("map");
  }, []);
  const pickView = (v: View) => {
    setView(v);
    history.replaceState(null, "", v === "map" ? "#map" : window.location.pathname);
  };

  const active = hover ?? start ?? null;
  let ap = -1;
  let ai = -1;
  parts.forEach((p, k) =>
    p.rows.forEach((r, i) => {
      if (r.key === active) {
        ap = k;
        ai = i;
      }
    }),
  );
  const on = ap >= 0;
  const N = parts.length;
  const cards = view === "map";
  const tickY = cards ? 29 : 18; // where a row's tick meets the rail: the first line of a row, or the top of a card

  // the bus on wide screens: rail i sits at i × (100% + gap) / N + 11px; the book's line comes down at 50%
  const rail = (i: number) => `(100% + ${GAP}px) * ${i} / ${N} + 11px`;
  const busWidth = `calc((100% + ${GAP}px) * ${N - 1} / ${N} + 2px)`;
  const litLeft = on ? `min(50%, calc(${rail(ap)}))` : "50%";
  const litWidth = on ? `calc(max(50%, calc(${rail(ap)})) - min(50%, calc(${rail(ap)})) + 2px)` : "0px";

  return (
    <div>
      <div className="mt-8 flex justify-center font-mono text-xs">
        <Switch label="View" options={[["list", "List"], ["map", "Map"]] as const} value={view} onChange={pickView} />
      </div>

      <div className="mt-10" onMouseLeave={() => setHover(null)}>
        {/* the book, with its facts either side on wide screens and above it on narrow ones */}
        <div className="mx-auto grid max-w-[640px] items-center gap-x-10 gap-y-2 sm:grid-cols-2 lg:max-w-none lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <div className="order-1 w-full lg:max-w-[300px] lg:justify-self-end">{factsA}</div>
          <div className="order-2 w-full lg:order-3 lg:max-w-[300px] lg:justify-self-start">{factsB}</div>
          <div className="order-3 mt-6 justify-self-center sm:col-span-2 lg:order-2 lg:col-span-1 lg:mt-0">{book}</div>
        </div>
        <span aria-hidden="true" className={`mx-auto block h-12 w-0.5 origin-top motion-safe:animate-grow-y ${on ? ON : OFF}`} />

        <div className="relative mx-auto max-w-[640px] lg:max-w-none" style={{ "--n": N } as CSSProperties}>
          {/* narrow: the line turns left to the rail. wide: it splits across the parts */}
          <span aria-hidden="true" className={`absolute left-[11px] right-1/2 top-0 h-0.5 origin-right motion-safe:animate-grow-x lg:hidden ${on ? ON : OFF}`} />
          <span aria-hidden="true" className="absolute top-0 hidden h-0.5 origin-center bg-line-2 motion-safe:animate-grow-x lg:block" style={{ left: 11, width: busWidth, animationDelay: "250ms" }} />
          <span aria-hidden="true" className={`absolute top-0 hidden h-0.5 transition-[left,width] duration-300 ease-out lg:block ${ON}`} style={{ left: litLeft, width: litWidth }} />
          <span aria-hidden="true" className="absolute left-1/2 top-px size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-[3px] ring-desk" />

          <div className="grid gap-x-12 lg:grid-cols-[repeat(var(--n),minmax(0,1fr))]">
            {parts.map((p, k) => {
              const here = k === ap;
              const before = on && k < ap; // narrow screens: the path runs down through this part to a later one
              const partLit = { lg: here, sm: here || before };
              return (
                <section key={p.n} aria-labelledby={`part-${p.n}`} className="relative pt-[34px]">
                  <Rail lit={partLit} className="top-0 h-[34px]" style={{ animationDelay: `${500 + k * 80}ms` }} />
                  <div className="relative pb-3 pl-[38px]">
                    <Rail lit={partLit} className="bottom-0 top-0" style={{ animationDelay: `${560 + k * 80}ms` }} />
                    <span aria-hidden="true" className="absolute left-0.5 top-px grid size-5 place-items-center rounded-[5px] bg-ink font-mono text-2xs font-medium leading-none text-desk">
                      {p.n}
                    </span>
                    <h3 id={`part-${p.n}`} className="font-mono text-xs font-medium uppercase leading-[22px] tracking-label text-ink">
                      {p.title}
                    </h3>
                    <p className="mt-0.5 text-code leading-[18px] text-muted">{p.blurb}</p>
                  </div>
                  <ol>
                    {p.rows.map((r, i) => {
                      const isActive = here && i === ai;
                      const last = i === p.rows.length - 1;
                      const segLit = { lg: here && i <= ai, sm: (here && i <= ai) || before };
                      const tailLit = { lg: here && i + 1 <= ai, sm: (here && i + 1 <= ai) || before };
                      const delay = { animationDelay: `${700 + k * 80 + i * 100}ms` };
                      const meta = r.minutes ? `${r.minutes} min` : "Planned";
                      const bullet = isActive
                        ? "rotate-[14deg] bg-tone-vivid"
                        : r.href
                          ? "bg-tone-deep dark:bg-tone-cover"
                          : "border-[1.5px] border-dashed border-faint";
                      const enter = () => setHover(r.key);
                      const line = (
                        <span className="flex items-end gap-2">
                          <span
                            className={`min-w-0 text-ui leading-[22px] transition-colors group-hover:text-tone-deep dark:group-hover:text-tone-cover ${
                              r.href ? "font-medium text-ink" : "text-ink-2"
                            }`}
                          >
                            <span className="mr-2 font-mono text-2xs font-normal text-muted">{r.code}</span>
                            {r.title}
                          </span>
                          <span aria-hidden="true" className={`mb-1.5 min-w-5 flex-1 border-b-[1.5px] border-dotted ${r.href ? "border-muted/60" : "border-faint"}`} />
                          <span className={`flex-none font-mono text-2xs uppercase leading-[22px] tracking-[0.04em] ${r.href ? "text-ink" : "text-muted"}`}>{meta}</span>
                        </span>
                      );
                      // the map: each row as a card with its lesson's book; the card you point at takes the course's
                      // colour and opens the question it answers
                      const body = cards ? (
                        <span
                          className={`flex gap-3.5 rounded-xl p-3 transition-colors duration-200 ${
                            isActive
                              ? "bg-tone-card ring-1 ring-tone-edge"
                              : r.href
                                ? "bg-sheet shadow-paper ring-1 ring-line"
                                : "border-[1.5px] border-dashed border-line-2"
                          }`}
                        >
                          <span className="w-12 flex-none sm:w-14">
                            {r.cover ?? <span aria-hidden="true" className="block aspect-[300/380] w-[92%] rounded-md border-[1.5px] border-dashed border-faint" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2 font-mono text-2xs uppercase leading-[18px] tracking-[0.04em]">
                              <span className="text-muted">{r.code}</span>
                              <span aria-hidden="true" className={`min-w-4 flex-1 border-b-[1.5px] border-dotted ${r.href ? "border-muted/60" : "border-faint"}`} />
                              <span className={r.href ? "text-ink" : "text-muted"}>{meta}</span>
                            </span>
                            <span
                              className={`mt-1 block text-ui leading-[21px] transition-colors group-hover:text-tone-deep dark:group-hover:text-tone-cover ${
                                r.href ? "font-medium text-ink" : "text-ink-2"
                              }`}
                            >
                              {r.title}
                            </span>
                            {isActive ? (
                              <span className="mt-1.5 block text-code leading-[18px] text-tone-ink">
                                <span className="mr-1.5 font-mono text-2xs uppercase tracking-label">{r.href ? "Answers" : "Will answer"}</span>
                                {r.question}
                              </span>
                            ) : null}
                          </span>
                        </span>
                      ) : (
                        line
                      );
                      return (
                        <li key={r.key} className={`group relative pl-[38px] ${cards ? "py-2" : "py-1.5"}`} onMouseEnter={enter}>
                          <Rail lit={segLit} className="top-0" style={{ height: tickY, ...delay }} />
                          {!last || k < N - 1 ? (
                            <Rail lit={tailLit} className={`bottom-0 ${last ? "lg:hidden" : ""}`} style={{ top: tickY, ...delay }} />
                          ) : null}
                          <span
                            aria-hidden="true"
                            className={`absolute left-3 h-0.5 w-3 origin-left transition-colors duration-200 motion-safe:animate-grow-x ${isActive ? ON : OFF}`}
                            style={{ top: tickY - 2, ...delay }}
                          />
                          <span
                            aria-hidden="true"
                            className={`absolute left-6 size-2.5 rounded-[2.5px] transition-[rotate,background-color] duration-300 motion-safe:animate-settle ${bullet}`}
                            style={{ top: tickY - 6, ...delay }}
                          />
                          {r.href ? (
                            <Link href={r.href} onFocus={enter} className="block no-underline motion-safe:animate-settle" style={delay}>
                              {body}
                            </Link>
                          ) : cards ? (
                            <button
                              type="button"
                              aria-expanded={isActive}
                              onFocus={enter}
                              onClick={enter}
                              className="block w-full cursor-pointer text-left motion-safe:animate-settle"
                              style={delay}
                            >
                              {body}
                            </button>
                          ) : (
                            <div className="motion-safe:animate-settle" style={delay}>
                              {body}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
