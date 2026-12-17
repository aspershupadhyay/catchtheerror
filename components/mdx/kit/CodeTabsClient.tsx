"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import Copy from "@/components/mdx/Copy";

// The switch for <CodeTabs>: a real tab list (arrow keys move between tabs), one panel shown at a time.
export default function CodeTabsClient({
  labels,
  copies,
  panels,
}: {
  labels: { label: string; sub?: string }[];
  copies: (string | null)[];
  panels: ReactNode[];
}) {
  const id = useId();
  const [at, setAt] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (i: number) => {
    const n = (i + labels.length) % labels.length;
    setAt(n);
    refs.current[n]?.focus();
  };
  return (
    <figure className="code" data-kind="tabs">
      <figcaption className="flex h-10 items-stretch gap-1 border-b border-white/10 pl-2 pr-1.5">
        <div role="tablist" aria-label="Versions of this example" className="flex min-w-0 items-stretch overflow-x-auto">
          {labels.map((l, i) => (
            <button
              key={l.label}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={`${id}-t${i}`}
              role="tab"
              type="button"
              aria-selected={i === at}
              aria-controls={`${id}-p${i}`}
              tabIndex={i === at ? 0 : -1}
              onClick={() => setAt(i)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") go(at + 1);
                else if (e.key === "ArrowLeft") go(at - 1);
                else if (e.key === "Home") go(0);
                else if (e.key === "End") go(labels.length - 1);
                else return;
                e.preventDefault();
              }}
              className="relative flex-none whitespace-nowrap px-2.5 font-mono text-2xs text-code-faint transition-colors hover:text-code-ink aria-selected:text-code-ink after:absolute after:inset-x-2.5 after:-bottom-px after:h-0.5 after:rounded-full aria-selected:after:bg-tone-vivid"
            >
              {l.label}
              {l.sub ? <span className="ml-1.5 text-code-faint">· {l.sub}</span> : null}
            </button>
          ))}
        </div>
        <span className="ml-auto flex flex-none items-center">
          <Copy text={copies[at] ?? undefined} />
        </span>
      </figcaption>
      {panels.map((p, i) => (
        <div key={i} id={`${id}-p${i}`} role="tabpanel" aria-labelledby={`${id}-t${i}`} hidden={i !== at} data-panel>
          {p}
        </div>
      ))}
    </figure>
  );
}
