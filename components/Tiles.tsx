import type { CSSProperties } from "react";
import CourseArt from "@/components/CourseArt";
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
export const tone = (t: Tone) => ({ "--tone": TONES[t] }) as CSSProperties;

// A course cover: a folder in the course's colour, with a drawing of the course's core idea and one tile per lesson. Sized by its container, so the same
// cover works as a 140px thumbnail and a 480px hero.
export function CourseCover({ course, n, className = "" }: { course: Course; n: number; className?: string }) {
  const states: TileState[] = course.modules.flatMap((m) => m.entries.map((e) => (e.kind === "lesson" ? "open" : "soon")));
  const first = states.indexOf("open");
  if (first >= 0) states[first] = "here";
  return (
    <div className={`relative aspect-[5/4] w-full [container-type:inline-size] ${className}`} style={tone(course.tone)} aria-hidden="true">
      {/* the folder's tab, a shade deeper than the body */}
      <div className="tone-field absolute left-0 top-0 h-[16%] w-[44%] rounded-t-[4cqw] brightness-[0.93]" />
      <div className="tone-field absolute inset-x-0 bottom-0 top-[9%] flex flex-col justify-between overflow-hidden rounded-[4cqw] rounded-tl-none p-[7cqw] shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_1px_2px_rgb(0_0_0/0.06)]">
        <div>
          <p className="font-mono text-[max(9px,3.6cqw)] uppercase tracking-[0.1em] opacity-70">course {String(n).padStart(2, "0")}</p>
          <p className="mt-[2.5cqw] text-[11cqw] font-head leading-[0.95] tracking-[-0.04em]">{course.short}</p>
        </div>
        <CourseArt slug={course.slug} className="absolute bottom-[5cqw] right-[5cqw] w-[54cqw] text-[var(--tone-deep)]" />
        <TileRow states={states} className="relative max-w-[36cqw] text-[max(6px,4.2cqw)] text-[var(--tone-deep)]" tile="w-[1em]" />
      </div>
    </div>
  );
}
