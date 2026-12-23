import type { MDXComponents } from "mdx/types";
import Link from "@/components/SmartLink";
import type { ComponentProps, ReactNode } from "react";
import { BlastRadius, CompoundingCalc, LeadCheck, TokenCost, UrlAnatomy } from "@/components/mdx/Calculators";
import { Compare, Figure, Side, Stat, Stats } from "@/components/mdx/Callouts";
import { CodeTabs, Pre } from "@/components/mdx/Code";
import { Bars, DataTable, LineChart } from "@/components/mdx/kit/Charts";
import { Flow, Pieces, Runs } from "@/components/mdx/kit/Motion";
import { Formula, M } from "@/components/mdx/kit/Formula";
import { Grid } from "@/components/mdx/kit/Grid";
import { Photos, Schedule, Timeline } from "@/components/mdx/kit/Still";
import { Arrows } from "@/components/mdx/kit/tools/Arrows";
import { Attend } from "@/components/mdx/kit/tools/Attend";
import { Bits } from "@/components/mdx/kit/tools/Bits";
import { Blocks } from "@/components/mdx/kit/tools/Blocks";
import { Combine } from "@/components/mdx/kit/tools/Combine";
import { Convolve } from "@/components/mdx/kit/tools/Convolve";
import { Descend } from "@/components/mdx/kit/tools/Descend";
import { Glue } from "@/components/mdx/kit/tools/Glue";
import { Knob } from "@/components/mdx/kit/tools/Knob";
import { Learner } from "@/components/mdx/kit/tools/Learner";
import { Network } from "@/components/mdx/kit/tools/Network";
import { Neuron } from "@/components/mdx/kit/tools/Neuron";
import { Reshape } from "@/components/mdx/kit/tools/Reshape";
import { Sampler } from "@/components/mdx/kit/tools/Sampler";
import { Slope } from "@/components/mdx/kit/tools/Slope";
import { Space } from "@/components/mdx/kit/tools/Space";
import { Wager } from "@/components/mdx/kit/tools/Wager";
import { Step, Steps, TemperatureDial } from "@/components/mdx/kit/Interactive";
import { Answer, Try } from "@/components/mdx/kit/Try";
import { Def, Term } from "@/components/mdx/kit/Term";
import { lessonBlocks } from "@/components/mdx/LessonBlocks";
import { slugOf } from "@/lib/mdx/slug";

function plain(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plain).join("");
  if (node && typeof node === "object" && "props" in node) return plain((node as { props: { children?: ReactNode } }).props.children);
  return "";
}
const slug = (node: ReactNode) => slugOf(plain(node));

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
  Figure,
  // a lesson page gives its own (lessonBlocks(slug)); anywhere else it's the first lesson that had them
  Drawing: lessonBlocks("tokens").Drawing,
  Glue,
  Flow,
  Runs,
  Pieces,
  // the lesson kit: see lib/lesson-rules.ts for what each is for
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
  Try,
  Answer,
  Term,
  Def,
  Grid,
  Combine,
  Reshape,
  Slope,
  Descend,
  Arrows,
  Neuron,
  Network,
  Convolve,
  Attend,
  Sampler,
  Wager,
  Space,
  Blocks,
  Schedule,
  Timeline,
  Learner,
  Knob,
  Bits,
  Photos,
  TemperatureDial,
  CompoundingCalc,
  TokenCost,
  UrlAnatomy,
  BlastRadius,
  LeadCheck,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
