import temml from "temml";
import type { ReactNode } from "react";
import Once from "@/components/Once";
import { keep } from "@/lib/once";

// Maths, typeset at build time as MathML: the browser draws it, screen readers read it, nothing ships to run.
// Write TeX in `tex`; wrap a part in \class{k1}{…}, \class{k2}{…} or \class{k3}{…} to colour it, and give `keys` the
// sentence that explains each coloured part, in the same order.

const KEY_DOT = ["bg-hl", "bg-tone-wash ring-1 ring-tone-edge", "bg-green-wash ring-1 ring-green/30"];

// Only \class is trusted, and only with the three key names: a lesson can't inject other markup through TeX.
const trust = (ctx: { command: string; class?: string }) => ctx.command === "\\class" && /^k[123]$/.test(ctx.class ?? "");

export function tex(src: string, display: boolean) {
  const mathml = temml
    .renderToString(src, { displayMode: display, trust, throwOnError: true, annotate: true })
    // a name of several letters (lim, ln, max) stands upright, and only a single letter leans
    .replace(/<mi>([A-Za-z]{2,})<\/mi>/g, '<mi class="fn">$1</mi>');
  if (!mathml.includes("<msqrt>")) return mathml;
  // browsers draw a root with a sign from the font, and ours has none. So there are two: one to look at, whose root is a
  // plain box with the sign drawn round it (.root in styles/globals.css), and the untouched one for having it read out
  const drawn = mathml.replace(/<msqrt>/g, '<mrow class="root">').replace(/<\/msqrt>/g, "</mrow>");
  return `<span aria-hidden="true">${drawn}</span><span class="sr-only">${mathml}</span>`;
}

export function Formula({ tex: src, keys = [], caption }: { tex: string; keys?: ReactNode[]; caption?: ReactNode }) {
  return (
    <figure className="formula kit-figure">
      <Once k={keep(tex(src, true))} tabIndex={0} className="overflow-x-auto py-1 text-center text-ink" />
      {keys.length ? (
        <ul className="mt-5 grid gap-3 [&>li]:mt-0! border-t border-line pt-4 text-sm leading-relaxed text-ink-2 sm:grid-cols-2 sm:gap-6">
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
  return <Once as="span" k={keep(tex(src, false))} className="whitespace-nowrap" />;
}
