import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";

// The lesson toolkit: the boxes a lesson can drop into its text. Each has one job, and a lesson uses each sparingly.

const body = "mt-2.5 text-[0.94em] leading-relaxed text-ink-2 [&>*+*]:mt-3";

// A belief most people arrive with, and what's actually true.
export function Mistake({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="callout rounded-md bg-red-wash/60 px-5 py-4.5 ring-1 ring-red/20 sm:px-6" aria-label="Common misconception">
      <p className="label inline-flex items-center gap-1.5 text-pen!">
        <span className="size-2 rotate-[14deg] rounded-[2px] bg-red" aria-hidden="true" /> common misconception
      </p>
      <p className="mt-2 font-normal tracking-snug text-[1.18em] leading-snug text-ink">{title}</p>
      <div className={body}>{children}</div>
    </aside>
  );
}

export function Fix({ title = "Do this instead", children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="callout rounded-md bg-green-wash/70 px-5 py-4.5 ring-1 ring-green/20 sm:px-6" aria-label={title}>
      <p className="label inline-flex items-center gap-1.5 text-green!">
        <Icon name="check" size={13} /> {title}
      </p>
      <div className={body}>{children}</div>
    </aside>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <aside className="callout rounded-md bg-sheet px-5 py-4.5 shadow-paper ring-1 ring-line sm:px-6" aria-label="Note">
      <p className="label">note</p>
      <div className={body}>{children}</div>
    </aside>
  );
}

// A line to keep, run through the highlighter.
export function Key({ children }: { children: ReactNode }) {
  return (
    <p className="key font-normal tracking-snug text-[1.22em] leading-[1.45] text-ink">
      <mark className="hl">{children}</mark>
    </p>
  );
}

export function Figure({ caption, children }: { caption?: ReactNode; children: ReactNode }) {
  return (
    <figure className="figure">
      <div className="grid-paper overflow-x-auto rounded-md bg-sheet p-5 ring-1 ring-line">{children}</div>
      {caption ? (
        <figcaption className="mt-2.5 text-sm text-muted">
          <span className="label mr-1.5 text-ink!">fig.</span> {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function Sources({ children }: { children: ReactNode }) {
  return (
    <section
      className="mt-16! border-t border-line pt-8 text-[0.92em] [&_li]:break-words [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:pl-5"
      aria-labelledby="further-reading"
    >
      <h2 id="further-reading" className="label mt-0! font-mono! text-2xs! tracking-label!">
        Further reading
      </h2>
      {children}
    </section>
  );
}
