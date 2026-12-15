import type { ComponentProps, ReactElement, ReactNode } from "react";
import { highlight } from "sugar-high";

// Code blocks are highlighted at build time (no highlighter shipped to the browser). sugar-high escapes the source
// before it wraps tokens in spans, so the HTML it returns is safe to inject.

function text(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(text).join("");
  return "";
}

export function Pre({ children, ...rest }: ComponentProps<"pre">) {
  const code = children as ReactElement<{ className?: string; children?: ReactNode }>;
  const lang = code?.props?.className?.replace(/^language-/, "") ?? "";
  const src = text(code?.props?.children).replace(/\n$/, "");
  return (
    <figure className="code">
      {lang ? <figcaption className="code-lang mono">{lang}</figcaption> : null}
      <pre {...rest}>
        <code dangerouslySetInnerHTML={{ __html: highlight(src) }} />
      </pre>
    </figure>
  );
}
