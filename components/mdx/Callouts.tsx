import type { ReactNode } from "react";
import Raised from "@/components/mdx/Raised";

// The few things besides drawings and code that a lesson can set apart from its text (lib/lesson-rules.ts lists them all).

/** Two options on the same points, side by side, so the difference is the only thing that changes. */
export function Compare({ children }: { children: ReactNode }) {
  return <div className="compare">{children}</div>;
}

export function Side({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <p className="fig-name">{title}</p>
      {children}
    </section>
  );
}

/** Big numbers, only when the number is the point. */
export function Stats({ children }: { children: ReactNode }) {
  return <div className="stats">{children}</div>;
}

export function Stat({ value, label, credit }: { value: ReactNode; label: ReactNode; credit?: ReactNode }) {
  return (
    <p>
      <b>
        <Raised>{value}</Raised>
      </b>
      {label}
      {credit ? <span className="credit">{credit}</span> : null}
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
