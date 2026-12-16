import type { ComponentType } from "react";
import Compounding, { meta as compounding } from "@/content/lessons/compounding-errors.mdx";
import Http, { meta as http } from "@/content/lessons/http-basics.mdx";
import Injection, { meta as injection } from "@/content/lessons/prompt-injection.mdx";
import Benchmarks, { meta as benchmarks } from "@/content/lessons/read-a-benchmark.mdx";
import Tokens, { meta as tokens } from "@/content/lessons/tokens.mdx";
import UrlToPage, { meta as urlToPage } from "@/content/lessons/url-to-page.mdx";

// The library's shape: courses hold modules, modules hold lessons. Everything below is derived from the COURSES list,
// so adding a lesson is one .mdx file, one import here, and its slug in a module.

export type LessonMeta = {
  slug: string;
  title: string;
  /** under ~155 characters: the meta description and the card text */
  description: string;
  /** the question the lesson answers */
  question: string;
  /** a common belief the lesson corrects */
  myth: string;
  minutes: number;
  level: "Starter" | "Intermediate";
  published: string;
  updated?: string;
  /** what you can do after reading */
  outcomes: string[];
};

export type Tone = "sky" | "butter" | "rose" | "sage" | "lilac" | "clay";

const WRITTEN: Record<string, LessonMeta & { Content: ComponentType; short: string }> = {
  tokens: { ...tokens, Content: Tokens, short: "Tokens: what AI reads" },
  "read-a-benchmark": { ...benchmarks, Content: Benchmarks, short: "Reading a benchmark" },
  "compounding-errors": { ...compounding, Content: Compounding, short: "Why long tasks fail" },
  "prompt-injection": { ...injection, Content: Injection, short: "Prompt injection" },
  "url-to-page": { ...urlToPage, Content: UrlToPage, short: "From URL to page" },
  "http-basics": { ...http, Content: Http, short: "HTTP, the conversation" },
};

/** a lesson slug that exists in content/lessons, or the working title of one that's planned */
type Slot = string | { soon: string };
type ModuleDef = { title: string; blurb: string; lessons: Slot[] };
type CourseDef = {
  slug: string;
  title: string;
  /** one or two words for covers and menus */
  short: string;
  tagline: string;
  description: string;
  tone: Tone;
  /** who it's for */
  audience: string;
  modules: ModuleDef[];
};

const DEFS: CourseDef[] = [
  {
    slug: "ai",
    title: "AI from the ground up",
    short: "AI",
    tagline: "How language models read, where they fail, and how to build on them without getting burned.",
    description:
      "A free course on how AI language models work: tokens, benchmarks, agents and security, with interactive labs and sources for every number.",
    tone: "sky",
    audience: "Anyone who uses AI tools and wants to know what's going on underneath. No maths background needed.",
    modules: [
      {
        title: "How models read",
        blurb: "What a model sees when you hit send, and why that decides your bill.",
        lessons: ["tokens", { soon: "Context windows: what the model can hold" }, { soon: "Embeddings: meaning as coordinates" }],
      },
      {
        title: "Judging what you're shown",
        blurb: "Benchmarks, demos and long-running agents: what the numbers do and don't say.",
        lessons: ["read-a-benchmark", "compounding-errors", { soon: "Running your own evals" }],
      },
      {
        title: "Building safely",
        blurb: "What changes when a model can act, and how to keep its mistakes small.",
        lessons: ["prompt-injection", { soon: "Giving an agent tools" }],
      },
    ],
  },
  {
    slug: "web",
    title: "How the web works",
    short: "The web",
    tagline: "From the address bar to pixels on a screen: the systems behind every page you open.",
    description:
      "A free course on how the web works: URLs, DNS, HTTP, browsers and APIs, explained step by step with tools you can try.",
    tone: "butter",
    audience: "New developers, and anyone who works next to them.",
    modules: [
      {
        title: "From address to page",
        blurb: "The relay race that runs every time you press Enter.",
        lessons: ["url-to-page", { soon: "DNS: how names become numbers" }],
      },
      {
        title: "Talking HTTP",
        blurb: "Requests, responses, and the small vocabulary every app shares.",
        lessons: ["http-basics", { soon: "Cookies, sessions and staying signed in" }, { soon: "Caching: the fastest request is none" }],
      },
      {
        title: "Inside the browser",
        blurb: "How HTML, CSS and JavaScript turn into something you can click.",
        lessons: [{ soon: "How a browser draws a page" }, { soon: "Why JavaScript makes pages wait" }],
      },
    ],
  },
  {
    slug: "git",
    title: "Git without fear",
    short: "Git",
    tagline: "The mental model first, the commands second. Know what every command does before you run it.",
    description: "A planned free course on Git: commits, branches, merges and undoing mistakes, built on a clear mental model.",
    tone: "sage",
    audience: "Anyone who has copied a Git command from the internet and hoped.",
    modules: [
      { title: "What Git stores", blurb: "Snapshots, not differences.", lessons: [{ soon: "A commit is a snapshot" }, { soon: "Branches are just labels" }] },
      { title: "Working with others", blurb: "Merging, rebasing and pull requests.", lessons: [{ soon: "Merge or rebase?" }, { soon: "Reading a conflict" }] },
      { title: "Undoing things", blurb: "Almost nothing is really lost.", lessons: [{ soon: "Reset, revert, restore" }, { soon: "The reflog safety net" }] },
    ],
  },
  {
    slug: "security",
    title: "Security for builders",
    short: "Security",
    tagline: "The handful of ideas that prevent most breaches, for people who ship things.",
    description: "A planned free course on practical security: passwords, encryption, access control and the common ways apps get broken.",
    tone: "rose",
    audience: "Developers and founders who don't have a security team.",
    modules: [
      { title: "Secrets", blurb: "Passwords, hashes and keys.", lessons: [{ soon: "How passwords should be stored" }, { soon: "Encryption in one diagram" }] },
      { title: "Access", blurb: "Who can do what.", lessons: [{ soon: "Authentication is not authorisation" }, { soon: "Least privilege" }] },
      { title: "Attacks", blurb: "How apps actually get broken.", lessons: [{ soon: "Injection, in every form" }, { soon: "Threat modelling in ten minutes" }] },
    ],
  },
];

export type Lesson = LessonMeta & {
  Content: ComponentType;
  /** a short title for menus and the lesson bar */
  short: string;
  /** "02.01": module, then position in the module */
  code: string;
  course: Course;
  module: Module;
  /** 0-based position among the course's written lessons */
  index: number;
  href: string;
};
export type Planned = { title: string; code: string };
export type Entry = { kind: "lesson"; lesson: Lesson } | { kind: "soon"; planned: Planned };
export type Module = { n: number; title: string; blurb: string; entries: Entry[] };
export type Course = Omit<CourseDef, "modules"> & {
  href: string;
  status: "live" | "soon";
  modules: Module[];
  /** the written lessons, in order */
  lessons: Lesson[];
  /** written + planned */
  total: number;
  minutes: number;
};

const pad = (n: number) => String(n).padStart(2, "0");

export const COURSES: readonly Course[] = DEFS.map((def) => {
  const course = { ...def, href: `/learn/${def.slug}`, modules: [], lessons: [], total: 0, minutes: 0, status: "soon" } as Course;
  def.modules.forEach((md, mi) => {
    const mod: Module = { n: mi + 1, title: md.title, blurb: md.blurb, entries: [] };
    md.lessons.forEach((slot, li) => {
      const code = `${pad(mi + 1)}.${pad(li + 1)}`;
      if (typeof slot !== "string") return void mod.entries.push({ kind: "soon", planned: { title: slot.soon, code } });
      const w = WRITTEN[slot];
      if (!w) throw new Error(`${def.slug}: module ${mi + 1} lists a lesson that doesn't exist: ${slot}`);
      const lesson: Lesson = { ...w, code, course, module: mod, index: course.lessons.length, href: `/learn/${def.slug}/${w.slug}` };
      course.lessons.push(lesson);
      mod.entries.push({ kind: "lesson", lesson });
    });
    course.modules.push(mod);
  });
  course.total = course.modules.reduce((s, m) => s + m.entries.length, 0);
  course.minutes = course.lessons.reduce((s, l) => s + l.minutes, 0);
  course.status = course.lessons.length ? "live" : "soon";
  return course;
});

export const LESSONS: readonly Lesson[] = COURSES.flatMap((c) => c.lessons);
export const LIVE = COURSES.filter((c) => c.status === "live");

export const courseBySlug = (slug: string) => COURSES.find((c) => c.slug === slug);
export const lessonBySlug = (slug: string) => LESSONS.find((l) => l.slug === slug);
export const written = (m: Module) => m.entries.flatMap((e) => (e.kind === "lesson" ? [e.lesson] : []));
