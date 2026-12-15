import type { ComponentType } from "react";
import Benchmarks, { meta as benchmarks } from "@/content/lessons/read-a-benchmark.mdx";
import Compounding, { meta as compounding } from "@/content/lessons/compounding-errors.mdx";
import Injection, { meta as injection } from "@/content/lessons/prompt-injection.mdx";
import Tokens, { meta as tokens } from "@/content/lessons/tokens.mdx";

export type LessonMeta = {
  slug: string;
  title: string;
  /** under ~155 characters: the meta description and the card text */
  description: string;
  /** the one mistake the lesson is built around */
  mistake: string;
  minutes: number;
  level: "Starter" | "Intermediate";
  published: string;
  updated?: string;
  /** what you can do after reading */
  outcomes: string[];
  /** slugs of videos that go with it */
  related?: string[];
};

export type Module = { n: number; title: string; blurb: string; slugs: string[] };

// The course, in order. A module is a question; its lessons answer it.
export const MODULES: readonly Module[] = [
  { n: 1, title: "How models see", blurb: "What a model actually reads, and why it decides your bill.", slugs: ["tokens"] },
  {
    n: 2,
    title: "Reading AI claims",
    blurb: "Benchmarks, demos and long-horizon agents: what the numbers do and don't say.",
    slugs: ["read-a-benchmark", "compounding-errors"],
  },
  { n: 3, title: "AI security", blurb: "When the text your AI reads starts giving the orders.", slugs: ["prompt-injection"] },
];

const SHORT: Record<string, string> = {
  tokens: "Tokens: what AI reads",
  "read-a-benchmark": "Reading a benchmark",
  "compounding-errors": "Why agents fail at step 14",
  "prompt-injection": "Prompt injection",
};

export type Lesson = LessonMeta & {
  Content: ComponentType;
  /** a short title for menus and the lesson bar */
  short: string;
  /** "02.01": module, then position in the module */
  code: string;
  module: Module;
  /** 0-based position in the whole course */
  index: number;
};

const ALL = [
  { ...tokens, Content: Tokens },
  { ...benchmarks, Content: Benchmarks },
  { ...compounding, Content: Compounding },
  { ...injection, Content: Injection },
];

export const LESSONS: readonly Lesson[] = MODULES.flatMap((m) =>
  m.slugs.map((slug, k) => {
    const l = ALL.find((x) => x.slug === slug);
    if (!l) throw new Error(`Module ${m.n} lists a lesson that doesn't exist: ${slug}`);
    return { ...l, short: SHORT[slug] ?? l.title, code: `${String(m.n).padStart(2, "0")}.${String(k + 1).padStart(2, "0")}`, module: m };
  }),
).map((l, index) => ({ ...l, index }));

export const lessonBySlug = (slug: string) => LESSONS.find((l) => l.slug === slug);
export const lessonsIn = (m: Module) => LESSONS.filter((l) => l.module.n === m.n);
export const courseMinutes = () => LESSONS.reduce((s, l) => s + l.minutes, 0);
