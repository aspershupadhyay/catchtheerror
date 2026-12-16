import type { CSSProperties } from "react";
import { Book } from "@/components/Cover";
import { toneVars } from "@/lib/color";
import type { Course, Tone } from "@/lib/courses";

// The tile is the site's unit. One tile is one lesson: outlined while it's open, solid once it's done, dashed while
// it's still being written, and red and tilted for the one you're on, like the logo's tile that hasn't clicked yet.
export type TileState = "done" | "open" | "here" | "soon";

const STYLE: Record<TileState, string> = {
  done: "bg-current",
  open: "ring-[1.5px] ring-current ring-inset opacity-80",
  here: "bg-red rotate-[14deg] shadow-[0_2px_0_rgb(0_0_0/0.12)]",
  soon: "border-[1.5px] border-dashed border-current opacity-45",
};

export function Tile({ state, className = "" }: { state: TileState; className?: string }) {
  return <i className={`block aspect-square rounded-[22%] transition-[rotate,background-color] duration-500 ease-spring ${STYLE[state]} ${className}`} />;
}

export function TileRow({ states, className = "", tile = "w-3" }: { states: TileState[]; className?: string; tile?: string }) {
  return (
    <span className={`flex flex-wrap gap-[0.35em] ${className}`} aria-hidden="true">
      {states.map((s, k) => (
        <Tile key={k} state={s} className={tile} />
      ))}
    </span>
  );
}

export const TONES: Record<Tone, string> = {
  sky: "var(--color-sky)",
  butter: "var(--color-butter)",
  rose: "var(--color-rose)",
  sage: "var(--color-sage)",
  lilac: "var(--color-lilac)",
  clay: "var(--color-clay)",
};
// a course's colour on an element: the hue and corrections for the formula, plus --tone (the cover shade) for markup
export const tone = (t: Tone) => ({ ...toneVars(t), "--tone": "oklch(calc(0.83 + var(--dl)) calc(0.085 * var(--k)) var(--h))" }) as CSSProperties;

// A course's book: the printed cover from lib/covers.ts. Sized by its container.
export function CourseCover({ course, className = "", priority = false }: { course: Course; n?: number; className?: string; priority?: boolean }) {
  return <Book coverKey={`course-${course.slug}`} className={className} priority={priority} />;
}
