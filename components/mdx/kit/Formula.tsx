import temml from "temml";
import type { ReactNode } from "react";

// Maths, typeset at build time as MathML: the browser draws it, screen readers read it, nothing ships to run.
// Write TeX in `tex`; wrap a part in \class{k1}{…}, \class{k2}{…} or \class{k3}{…} to colour it, and give `keys` the
// sentence that explains each coloured part, in the same order.

const KEY_DOT = ["bg-hl", "bg-tone-wash ring-1 ring-tone-edge", "bg-green-wash ring-1 ring-green/30"];

// Only \class is trusted, and only with the three key names: a lesson can't inject other markup through TeX.
const trust = (ctx: { command: string; class?: string }) => ctx.command === "\\class" && /^k[123]$/.test(ctx.class ?? "");

export function tex(src: string, display: boolean) {
  return temml.renderToString(src, {
    displayMode: display,
    trust,
    throwOnError: true,
    annotate: true,
  });
}

export function Formula({ tex: src, keys = [], caption }: { tex: string; keys?: ReactNode[]; caption?: ReactNode }) {
  return (
    <figure className="formula kit-figure rounded-lg bg-sheet px-5 py-6 shadow-paper ring-1 ring-line sm:px-7">
      <div className="overflow-x-auto py-1 text-center text-ink" dangerouslySetInnerHTML={{ __html: tex(src, true) }} />
      {keys.length ? (
        <ul className="mt-5 grid gap-3 border-t border-line pt-4 text-sm leading-relaxed text-ink-2 sm:grid-cols-2 sm:gap-6">
          {keys.map((k, i) => (
            <li key={i} className="flex gap-2.5">
              <span aria-hidden="true" className={`mt-1.5 size-2.5 flex-none rounded-[3px] ${KEY_DOT[i] ?? "bg-line-2"}`} />
              <span>{k}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {caption ? <figcaption className="mt-3 text-center text-sm text-muted">{caption}</figcaption> : null}
    </figure>
  );
}

/** Maths inside a sentence: <M tex="e^{z}" />. */
export function M({ tex: src }: { tex: string }) {
  return <span className="whitespace-nowrap" dangerouslySetInnerHTML={{ __html: tex(src, false) }} />;
}
