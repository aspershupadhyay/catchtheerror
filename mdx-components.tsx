import type { MDXComponents } from "mdx/types";
import Link from "@/components/SmartLink";
import type { ComponentProps, ReactNode } from "react";
import { BlastRadius, CompoundingCalc, LeadCheck, TokenCost, UrlAnatomy } from "@/components/mdx/Calculators";
import { Compare, Figure, Fix, Key, Mistake, Note, Pair, Side, Sources, Stat, Stats } from "@/components/mdx/Callouts";
import { CodeTabs, Pre } from "@/components/mdx/Code";
import Quiz from "@/components/mdx/Quiz";
import { Count, Proof, Slip, Word } from "@/components/mdx/Slip";
import { Bars, DataTable, LineChart } from "@/components/mdx/kit/Charts";
import { Guess } from "@/components/mdx/kit/Guess";
import { Flow, Pieces, Runs } from "@/components/mdx/kit/Motion";
import { AtWork, Story } from "@/components/mdx/kit/Story";
import { Formula, M } from "@/components/mdx/kit/Formula";
import { Checkpoint, Step, Steps, TemperatureDial } from "@/components/mdx/kit/Interactive";
import { Def, Term } from "@/components/mdx/kit/Term";

function plain(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plain).join("");
  if (node && typeof node === "object" && "props" in node) return plain((node as { props: { children?: ReactNode } }).props.children);
  return "";
}
const slug = (node: ReactNode) =>
  plain(node)
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Headings get ids, so every section can be linked to (and the contents list can find them).
function H2({ children }: { children?: ReactNode }) {
  const id = slug(children);
  return (
    <h2 id={id}>
      <a href={`#${id}`} className="anchor">
        {children}
      </a>
    </h2>
  );
}
function H3({ children }: { children?: ReactNode }) {
  return <h3 id={slug(children)}>{children}</h3>;
}

// Internal links use the router; external ones open in a new tab without handing over window.opener or a referrer.
function A({ href = "", children, ...rest }: ComponentProps<"a">) {
  if (href.startsWith("/") || href.startsWith("#")) return <Link href={href} {...rest}>{children}</Link>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  );
}

function Table(props: ComponentProps<"table">) {
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label="Table">
      <table {...props} />
    </div>
  );
}

const components: MDXComponents = {
  h2: H2,
  h3: H3,
  a: A,
  pre: Pre,
  table: Table,
  Mistake,
  Fix,
  Note,
  Key,
  Figure,
  Sources,
  Quiz,
  Story,
  Guess,
  Flow,
  Runs,
  Pieces,
  AtWork,
  // the lesson kit: see lib/lesson-rules.ts for what each is for
  Pair,
  Compare,
  Side,
  Stats,
  Stat,
  CodeTabs,
  LineChart,
  Bars,
  DataTable,
  Formula,
  M,
  Steps,
  Step,
  Checkpoint,
  Term,
  Def,
  TemperatureDial,
  CompoundingCalc,
  TokenCost,
  UrlAnatomy,
  BlastRadius,
  LeadCheck,
  // the lessons you play, and anything the AI says
  Slip,
  Proof,
  Count,
  Word,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
