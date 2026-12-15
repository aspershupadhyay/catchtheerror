"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { useDone } from "@/components/learn/progress";

export type CurriculumModule = {
  n: number;
  title: string;
  lessons: { slug: string; short: string; code: string; minutes: number }[];
};

// The course down the side of every lesson: where you are, what's done, what's next.
export default function Curriculum({ modules, current }: { modules: CurriculumModule[]; current: string }) {
  const done = useDone();
  const total = modules.reduce((s, m) => s + m.lessons.length, 0);
  const finished = modules.reduce((s, m) => s + m.lessons.filter((l) => done.includes(l.slug)).length, 0);

  return (
    <nav aria-label="Course">
      <p className="label px-2.5">curriculum</p>
      <ol className="mt-3 flex flex-col gap-4">
        {modules.map((m) => {
          const d = m.lessons.filter((l) => done.includes(l.slug)).length;
          return (
            <li key={m.n}>
              <p className="flex items-baseline gap-2 px-2.5 text-[13px] font-semibold text-ink">
                <span className="font-mono text-2xs font-normal text-muted">{String(m.n).padStart(2, "0")}</span>
                <span className="flex-1">{m.title}</span>
                <span className={`font-mono text-2xs font-normal ${d === m.lessons.length ? "text-green" : "text-muted"}`}>
                  {d}/{m.lessons.length}
                </span>
              </p>
              <ol className="mt-1 flex flex-col">
                {m.lessons.map((l) => {
                  const isDone = done.includes(l.slug);
                  const isHere = l.slug === current;
                  return (
                    <li key={l.slug}>
                      <Link
                        href={`/learn/${l.slug}`}
                        aria-current={isHere ? "page" : undefined}
                        className={`group flex items-center gap-2.5 rounded-sm px-2.5 py-[7px] text-[13.5px] leading-snug no-underline transition-colors ${
                          isHere ? "bg-sheet font-medium text-ink shadow-paper ring-1 ring-line" : "text-ink-2 hover:bg-ink/[0.045] hover:text-ink"
                        }`}
                      >
                        <span
                          className={`grid size-4 flex-none place-items-center rounded-full ring-1 ${
                            isDone ? "bg-green text-sheet ring-green" : isHere ? "ring-ink" : "ring-line-2"
                          }`}
                          aria-hidden="true"
                        >
                          {isDone ? <Icon name="check" size={10} /> : isHere ? <span className="size-1.5 rounded-full bg-red" /> : null}
                        </span>
                        <span className="flex-1">{l.short}</span>
                        <span className="font-mono text-[10.5px] text-muted">{l.minutes}′</span>
                        {isDone ? <span className="sr-only"> (done)</span> : null}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </li>
          );
        })}
      </ol>
      <div className="mt-6 rounded-md bg-sheet-2/70 p-3.5 ring-1 ring-line">
        <p className="flex items-baseline justify-between text-[13px] text-ink-2">
          <span>
            <strong className="text-ink">
              {finished} of {total}
            </strong>{" "}
            lessons done
          </span>
          <span className="font-mono text-2xs text-muted">{Math.round((finished / total) * 100)}%</span>
        </p>
        <span className="mt-2.5 flex gap-1" aria-hidden="true">
          {Array.from({ length: total }, (_, k) => (
            <i key={k} className={`h-1.5 flex-1 rounded-full ${k < finished ? "bg-green" : "bg-line-2"}`} />
          ))}
        </span>
        <p className="mt-2.5 text-[11.5px] leading-snug text-muted">Saved in this browser only. No account needed.</p>
      </div>
    </nav>
  );
}
