import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import Raised from "@/components/mdx/Raised";
import copy from "@/content/dig.json";

// The lesson toolkit: the boxes a lesson can drop into its text. Each has one job, and a lesson uses each sparingly.

const body = "mt-2.5 text-[0.94em] leading-relaxed [&>*+*]:mt-3";

// A belief most people arrive with, written on a slip like everything else that's wrong here, and what's actually true.
export function Mistake({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="callout" aria-label="Something people get wrong">
      <div className="nope">
        <p className="slip">{title}</p>
        <span className="stamp" aria-hidden="true">
          {copy.lesson.stamp}
        </span>
      </div>
      <div className={`${body} mt-8! text-[1em]!`}>{children}</div>
    </aside>
  );
}

export function Fix({ title = "Do this instead", children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="callout inked rounded-md px-5 py-4.5 sm:px-6" aria-label={title}>
      <p className="inline-flex items-center gap-2 font-head text-green">
        <Icon name="check" size={18} /> {title}
      </p>
      <div className={body}>{children}</div>
    </aside>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <aside className="callout inked rounded-md px-5 py-4.5 sm:px-6" aria-label="Note">
      <div className={body}>{children}</div>
    </aside>
  );
}

// The one idea to keep from a section: the only yellow thing in a lesson.
export function Key({ children }: { children: ReactNode }) {
  return (
    <aside className="key rounded-md bg-sticky px-5 py-4.5 font-head text-[1.08em] leading-normal text-paper-ink sm:px-6" aria-label="The idea">
      <p>{children}</p>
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
    <section className="rounded-lg inked px-5 py-4 nth-2:bg-tone-wash nth-2:ring-tone-edge">
      <p className="font-medium text-ink">{title}</p>
      <div className="mt-2 text-[0.94em] leading-relaxed text-ink-2 [&>*+*]:mt-2 [&_code]:text-ink">{children}</div>
    </section>
  );
}

// Big numbers, only when the number is the point. Each names where it comes from.
export function Stats({ children }: { children: ReactNode }) {
  return <div className="kit grid grid-cols-2 gap-x-6 gap-y-5 rounded-lg inked px-5 py-5 sm:px-6">{children}</div>;
}

export function Stat({ value, label, source }: { value: ReactNode; label: ReactNode; source?: ReactNode }) {
  return (
    <p className="min-w-0">
      <span className="block text-3xl leading-none tracking-tight text-ink tabular-nums">
        <Raised>{value}</Raised>
      </span>
      <span className="mt-2 block text-sm leading-snug text-ink-2">{label}</span>
      {source ? <span className="mt-1 block label">{source}</span> : null}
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

/** Where a lesson's facts come from: always its last block. */
export function Sources({ children }: { children: ReactNode }) {
  return (
    <section className="sources" aria-labelledby="sources">
      <h2 id="sources">{copy.lesson.sources}</h2>
      {children}
    </section>
  );
}
