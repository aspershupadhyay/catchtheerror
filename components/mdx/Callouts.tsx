import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import Raised from "@/components/mdx/Raised";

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

// The one idea to keep from a section: a dark card, the only one on the page that is, with the red tile.
export function Key({ children }: { children: ReactNode }) {
  return (
    <aside className="key rounded-lg bg-ink px-5 py-4.5 text-desk shadow-lift sm:px-6" aria-label="The idea">
      <p className="flex gap-3 text-[1.04em] leading-relaxed">
        <span aria-hidden="true" className="mt-[0.55em] size-2.5 flex-none rotate-[14deg] rounded-[2.5px] bg-red" />
        <span>
          <strong className="font-medium text-desk">The idea: </strong>
          {children}
        </span>
      </p>
    </aside>
  );
}

// A mistake and its fix, side by side, so the eye goes from one to the other.
export function Pair({ children }: { children: ReactNode }) {
  return <div className="kit grid gap-3 sm:grid-cols-2 [&>.callout]:my-0!">{children}</div>;
}

// Two options on the same rows, so the difference is the only thing that changes. The second is lit in the course colour.
export function Compare({ children }: { children: ReactNode }) {
  return <div className="kit grid gap-3 sm:grid-cols-2">{children}</div>;
}

export function Side({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg bg-sheet px-5 py-4 shadow-paper ring-1 ring-line nth-2:bg-tone-wash nth-2:ring-tone-edge">
      <p className="font-medium text-ink">{title}</p>
      <div className="mt-2 text-[0.94em] leading-relaxed text-ink-2 [&>*+*]:mt-2 [&_code]:text-ink">{children}</div>
    </section>
  );
}

// Big numbers, only when the number is the point. Each names where it comes from.
export function Stats({ children }: { children: ReactNode }) {
  return <div className="kit grid grid-cols-2 gap-x-6 gap-y-5 rounded-lg bg-sheet px-5 py-5 shadow-paper ring-1 ring-line sm:px-6">{children}</div>;
}

export function Stat({ value, label, source }: { value: ReactNode; label: ReactNode; source?: ReactNode }) {
  return (
    <p className="min-w-0">
      <span className="block text-3xl leading-none tracking-tight text-ink tabular-nums">
        <Raised>{value}</Raised>
      </span>
      <span className="mt-2 block text-sm leading-snug text-ink-2">{label}</span>
      {source ? <span className="mt-1 block font-mono text-2xs uppercase tracking-[0.06em] text-muted">{source}</span> : null}
    </p>
  );
}

// <Figure caption="…">…</Figure>: a drawing the reader can open full size. As in the chapter reader's design, the
// caption shows in the enlarged view, wiping in under the figure; screen readers get it from the figure's label.
export function Figure({ caption, children }: { caption: string; children: ReactNode }) {
  if (!caption?.trim()) throw new Error("<Figure>: needs a caption");
  return (
    <figure className="rd-fig" data-cap={caption} aria-label={caption}>
      <div className="scroll pic" role="button" tabIndex={0} aria-label={`Enlarge figure: ${caption}`}>
        {children}
      </div>
    </figure>
  );
}

export function Sources({ children }: { children: ReactNode }) {
  return (
    <section
      className="mt-16! border-t border-line pt-8 text-[0.92em] [&_li]:break-words [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:pl-5"
      aria-labelledby="further-reading"
    >
      <h2 id="further-reading" className="label mt-0! mb-3! font-mono! text-2xs! tracking-label!">
        Further reading
      </h2>
      {children}
    </section>
  );
}
