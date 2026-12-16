import type { ComponentProps, ReactElement, ReactNode } from "react";
import { highlight } from "sugar-high";
import Copy from "@/components/mdx/Copy";

// Code blocks are highlighted at build time (no highlighter shipped to the browser). sugar-high escapes the source
// before it wraps tokens in spans, so the HTML it returns is safe to inject.

function text(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(text).join("");
  return "";
}

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// plain text and diagrams aren't code: highlighting them would colour a "//" as a comment
const PLAIN = new Set(["text", "txt", "plain"]);

export function Pre({ children, ...rest }: ComponentProps<"pre">) {
  const code = children as ReactElement<{ className?: string; children?: ReactNode }>;
  const lang = code?.props?.className?.replace(/^language-/, "") ?? "";
  const src = text(code?.props?.children).replace(/\n$/, "");
  return (
    <figure className="code">
      <figcaption className="flex h-10 items-center justify-between border-b border-line bg-sheet-2/60 pl-4 pr-1.5">
        <span className="label inline-flex items-center gap-2">
          <span className="flex gap-1" aria-hidden="true">
            <i className="size-2 rounded-full bg-line-2" />
            <i className="size-2 rounded-full bg-line-2" />
            <i className="size-2 rounded-full bg-line-2" />
          </span>
          {lang || "code"}
        </span>
        <Copy />
      </figcaption>
      {/* focusable, so a keyboard can scroll a long line sideways (WCAG 2.1.1) */}
      <pre {...rest} tabIndex={0} aria-label={`${lang || "code"} example`}>
        <code dangerouslySetInnerHTML={{ __html: PLAIN.has(lang) ? escape(src) : highlight(src) }} />
      </pre>
    </figure>
  );
}
