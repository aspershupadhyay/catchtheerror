import { Children, isValidElement, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { highlight, type LanguageName } from "sugar-high";
import Copy from "@/components/mdx/Copy";
import CodeTabsClient from "@/components/mdx/kit/CodeTabsClient";
import Run from "@/components/mdx/kit/Run";
import tested from "@/content/runs.json";
import copy from "@/content/words.json";
import { codeHash } from "@/lib/run-box";
import { fill } from "@/lib/words";
import { fenceMeta, lineSet } from "@/lib/mdx/kit";

// Code blocks are highlighted at build time (no highlighter shipped to the browser). sugar-high escapes the source
// before it wraps tokens in spans, so the HTML it returns is safe to inject.
//
// A fence can carry options after its language (lib/mdx/rehype-code-meta.mjs keeps them):
//   ```python file=softmax.py mark=4      a file name, and lines to light
//   ```python file=play.py after=learn.py  carries on from an earlier box, and says so: on its own it wouldn't run
//   ```output                              the result of the block above, joined to it
//   ```diff                                + and - lines shown as added and removed
//   ```console                             $ lines are commands (Copy takes only those), the rest is what came back
// Wrap several fences in <CodeTabs> to show one at a time.

type CodeEl = ReactElement<{
  className?: string;
  children?: ReactNode;
  "data-meta"?: string;
}>;

function text(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(text).join("");
  return "";
}

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// plain text and diagrams aren't code: highlighting them would colour a "//" as a comment
const PLAIN = new Set(["text", "txt", "plain"]);
const NAMES: Record<string, string> = {
  py: "Python",
  python: "Python",
  js: "JavaScript",
  ts: "TypeScript",
  tsx: "TypeScript",
  bash: "Shell",
  sh: "Shell",
  json: "JSON",
  http: "HTTP",
  html: "HTML",
  css: "CSS",
};

// what each language is called by the highlighter: a # starts a comment in Python, and a // doesn't
const GRAMMAR: Record<string, LanguageName> = {
  py: "python",
  python: "python",
  js: "javascript",
  ts: "typescript",
  tsx: "typescript",
  bash: "shell",
  sh: "shell",
  json: "json",
  html: "html",
  css: "css",
  yaml: "yaml",
  yml: "yaml",
  toml: "toml",
  dockerfile: "dockerfile",
  sql: "sql",
};

/** What a fence holds: its language, source and options. */
export function fence(code: CodeEl | undefined) {
  const lang = code?.props?.className?.replace(/^language-/, "") ?? "";
  const src = text(code?.props?.children).replace(/\n$/, "");
  const meta = fenceMeta(code?.props?.["data-meta"]);
  return { lang, src, meta };
}

/** The source as HTML, one entry per line. sugar-high wraps each line in a balanced <span class="sh__line">. */
const shLines = (src: string, plain: boolean, lang = "") =>
  plain
    ? escape(src).split("\n")
    : highlight(src, { lang: GRAMMAR[lang] })
        .split("\n")
        .map((l) => l.replace(/^<span class="sh__line">/, "").replace(/<\/span>$/, ""));

/** One <span class="line"> per source line, so lines can be numbered and lit. */
const lines = (ls: string[], cls: (i: number) => string) => ls.map((l, i) => `<span class="line${cls(i)}">${/^(<[^>]*>)*$/.test(l) ? " " : l}</span>`).join("");

function render({ lang, src, meta }: ReturnType<typeof fence>) {
  if (lang === "console" || lang === "terminal") {
    const ls = src.split("\n");
    const html = ls
      .map((l) =>
        l.startsWith("$ ")
          ? `<span class="line cmd"><span class="prompt" aria-hidden="true">$ </span>${escape(l.slice(2))}</span>`
          : `<span class="line out">${escape(l) || " "}</span>`,
      )
      .join("");
    const copy = ls
      .filter((l) => l.startsWith("$ "))
      .map((l) => l.slice(2))
      .join("\n");
    return { html, copy, kind: "console" };
  }
  if (lang === "diff") {
    const ls = src.split("\n");
    const marks = ls.map((l) => (l.startsWith("+") ? " add" : l.startsWith("-") ? " del" : ""));
    const body = ls.map((l) => (/^[+\- ]/.test(l) ? l.slice(1) : l)).join("\n");
    const lang2 = meta.lang ?? "";
    const html = lines(shLines(body, !lang2 || PLAIN.has(lang2), lang2), (i) => marks[i]);
    return {
      html,
      copy: ls
        .filter((l) => !l.startsWith("-"))
        .map((l) => (/^[+ ]/.test(l) ? l.slice(1) : l))
        .join("\n"),
      kind: "diff",
    };
  }
  const lit = lineSet(meta.mark);
  return {
    html: lines(shLines(src, PLAIN.has(lang), lang), (i) => (lit.has(i + 1) ? " mark" : "")),
    copy: null,
    kind: PLAIN.has(lang) ? "plain" : "code",
  };
}

/** The label a code box (or its tab) carries: the file name, else the language. */
export const codeLabel = (f: ReturnType<typeof fence>) => f.meta.file ?? f.meta.title ?? NAMES[f.lang] ?? (f.lang || "code");

export function CodeBody({ f }: { f: ReturnType<typeof fence> }) {
  const r = render(f);
  return (
    /* focusable, so a keyboard can scroll a long line sideways (WCAG 2.1.1) */
    <pre tabIndex={0} aria-label={`${codeLabel(f)} example`} className={`kind-${r.kind}`}>
      <code dangerouslySetInnerHTML={{ __html: r.html }} />
    </pre>
  );
}

export function Output({ src, label = "Output" }: { src: string; label?: string }) {
  return (
    <div className="code-out flex gap-4 border-t border-line px-5 py-3 font-mono text-code">
      <span className="flex-none pt-px text-2xs uppercase tracking-[0.08em] text-code-faint">{label}</span>
      {/* focusable for the same reason as the code: a keyboard can scroll a long line */}
      <samp tabIndex={0} className="min-w-0 overflow-x-auto whitespace-pre text-code-out">{src}</samp>
    </div>
  );
}

function Bar({ label, lang, after, copy: text, run, children }: { label: string; lang?: string; /** the box this one carries on from */ after?: string; copy?: string | null; /** it has a Run button */ run?: boolean; children?: ReactNode }) {
  const more = after ? fill(copy.kit.code.below, { file: after }) : lang && lang !== label ? lang : null;
  return (
    <figcaption className="flex min-h-10 items-center gap-3 border-b border-line py-1 pl-4 pr-1.5">
      {children ?? (
        // the file's name comes first: on a phone, what's said about it goes on a line of its own rather than squeeze it
        <span className="inline-flex min-w-0 flex-wrap items-center gap-x-2 font-mono text-2xs text-code-ink">
          <span className="max-w-full truncate">{label}</span>
          {more ? <span className="max-w-full truncate text-code-faint">· {more}</span> : null}
        </span>
      )}
      <span className="ml-auto flex flex-none items-center gap-1">
        {run ? <Run /> : null}
        <Copy text={text ?? undefined} />
      </span>
    </figcaption>
  );
}

// the boxes that were run in the browser's own Python and printed what the lesson shows (scripts/runs.mjs), by the name of their code
type Tested = { first?: boolean; files?: string[]; libs?: string[] };
const RUNS = new Map<string, Tested>(Object.values(tested.lessons as Record<string, { boxes: Record<string, Tested> }>).flatMap((l) => Object.entries(l.boxes)));

/** what the browser has to know about a Python box to run it, or to run one that comes after it */
function python(f: ReturnType<typeof fence>) {
  if (f.lang !== "python" && f.lang !== "py") return {};
  const { libs, ...run } = RUNS.get(codeHash(f.src)) ?? {};
  return { "data-py": tested.python, "data-sleeper": tested.sleeper, "data-file": f.meta.file, "data-after": f.meta.after, "data-run": RUNS.has(codeHash(f.src)) ? JSON.stringify(run) : undefined, "data-libs": libs?.join(" ") };
}

export function Pre({ children }: ComponentProps<"pre">) {
  const f = fence(children as CodeEl);
  if (f.lang === "output") return <Output src={f.src} label={f.meta.label} />;
  const r = render(f);
  const py = python(f);
  const label = f.lang === "console" || f.lang === "terminal" ? (f.meta.title ?? "Terminal") : codeLabel(f);
  return (
    <figure className="code" data-kind={r.kind} {...py}>
      <Bar label={label} lang={f.meta.file ? NAMES[f.lang] : undefined} after={f.meta.after} copy={r.copy} run={!!py["data-run"]} />
      <CodeBody f={f} />
    </figure>
  );
}

/**
 * Several versions of one example, one shown at a time (PyTorch, NumPy). Each tab is a fence; an ```output fence
 * right after one belongs to it. Built here, switched in the browser.
 */
export function CodeTabs({ children }: { children: ReactNode }) {
  const tabs: {
    label: string;
    f: ReturnType<typeof fence>;
    out?: { src: string; label?: string };
  }[] = [];
  for (const child of Children.toArray(children)) {
    if (!isValidElement(child)) continue;
    const f = fence((child.props as { children?: ReactNode }).children as CodeEl);
    if (!f.src && !f.lang) continue;
    if (f.lang === "output" && tabs.length) tabs[tabs.length - 1].out = { src: f.src, label: f.meta.label };
    else tabs.push({ label: codeLabel(f), f });
  }
  if (!tabs.length) return null;
  return (
    <CodeTabsClient
      labels={tabs.map((t) => ({
        label: t.label,
        sub: t.f.meta.after ? fill(copy.kit.code.below, { file: t.f.meta.after }) : t.f.meta.file ? NAMES[t.f.lang] : undefined,
      }))}
      copies={tabs.map((t) => render(t.f).copy ?? null)}
      panels={tabs.map((t, i) => (
        <div key={i}>
          <CodeBody f={t.f} />
          {t.out ? <Output src={t.out.src} label={t.out.label} /> : null}
        </div>
      ))}
    />
  );
}
