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

/** a lesson slug that exists in content/lessons, or a planned one: its working title and the question it will answer */
type Slot = string | { soon: string; q: string };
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
  /** what you need before starting, in plain words */
  before: string;
  /** a course worth taking first, if any */
  after?: string;
  /** what you can do once you've finished the course */
  outcomes: string[];
  modules: ModuleDef[];
};

// The plan for every course. The rules for how a course is shaped are in CURRICULUM.md: three or four modules, each a
// short arc of three lessons, each lesson one question. Planned lessons carry the question they will answer, so a
// course page shows its whole route before the lessons exist.
const DEFS: CourseDef[] = [
  {
    slug: "web",
    title: "How the web works",
    short: "The web",
    tagline: "From the address bar to pixels on a screen: the systems behind every page you open.",
    description:
      "A free course on how the web works: URLs, DNS, HTTP, browsers and APIs, explained step by step with tools you can try.",
    tone: "butter",
    audience: "New developers, and anyone who works next to them.",
    before: "Nothing. If you can open a web page, you can start.",
    outcomes: [
      "Trace what happens between pressing Enter and seeing a page",
      "Read a request and a response, and tell which side failed",
      "Explain why a page is slow, and which fix would help",
    ],
    modules: [
      {
        title: "From address to page",
        blurb: "The relay race that runs every time you press Enter.",
        lessons: [
          "url-to-page",
          { soon: "DNS: how names become numbers", q: "How does a name like example.com turn into a machine you can reach?" },
          { soon: "TLS: the padlock, explained", q: "What does the padlock actually promise, and what doesn't it?" },
        ],
      },
      {
        title: "Talking HTTP",
        blurb: "Requests, responses, and the small vocabulary every app shares.",
        lessons: [
          "http-basics",
          { soon: "Cookies, sessions and staying signed in", q: "How does a site remember you between clicks?" },
          { soon: "Caching: the fastest request is none", q: "Why does a page load faster the second time?" },
        ],
      },
      {
        title: "Inside the browser",
        blurb: "How HTML, CSS and JavaScript turn into something you can click.",
        lessons: [
          { soon: "How a browser draws a page", q: "What does the browser do between getting the HTML and showing pixels?" },
          { soon: "Why JavaScript makes pages wait", q: "Why can one script freeze a whole page?" },
          { soon: "What makes a page feel fast", q: "Which of the speed numbers do people actually feel?" },
        ],
      },
    ],
  },
  {
    slug: "ai",
    title: "AI from the ground up",
    short: "AI",
    tagline: "How language models read, where they fail, and how to build on them without getting burned.",
    description:
      "A free course on how AI language models work: tokens, benchmarks, agents and security, with interactive labs and sources for every number.",
    tone: "sky",
    audience: "Anyone who uses AI tools and wants to know what's going on underneath. No maths background needed.",
    before: "Nothing. Some lessons show a little code, and explain every line.",
    outcomes: [
      "Explain what a model sees, and estimate what a prompt costs",
      "Read a benchmark or a demo and spot what it leaves out",
      "Design an AI feature that fails small instead of failing silently",
    ],
    modules: [
      {
        title: "How models read",
        blurb: "What a model sees when you hit send, and why that decides your bill.",
        lessons: [
          "tokens",
          { soon: "Next-token prediction", q: "If a model only predicts the next word, where do whole answers come from?" },
          { soon: "Context windows: what the model can hold", q: "Why does a model forget what you said an hour ago?" },
          { soon: "Embeddings: meaning as coordinates", q: "How can a computer tell that two different sentences mean the same thing?" },
        ],
      },
      {
        title: "Judging what you're shown",
        blurb: "Benchmarks, demos and long-running agents: what the numbers do and don't say.",
        lessons: [
          "read-a-benchmark",
          "compounding-errors",
          { soon: "Why models make things up", q: "Why does a model state wrong facts so confidently?" },
          { soon: "Running your own evals", q: "How do you know a model is good at your task, not just at tests?" },
        ],
      },
      {
        title: "Building safely",
        blurb: "What changes when a model can act, and how to keep its mistakes small.",
        lessons: [
          "prompt-injection",
          { soon: "Giving an agent tools", q: "What should an AI be allowed to do on its own?" },
          { soon: "Retrieval: answers from your own documents", q: "How do you get a model to answer from your files instead of its memory?" },
        ],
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
    before: "A terminal you can type into. No Git knowledge needed.",
    outcomes: [
      "Picture what a commit, a branch and a merge really are",
      "Undo almost any mistake without losing work",
      "Work on a shared project and resolve a conflict calmly",
    ],
    modules: [
      {
        title: "What Git stores",
        blurb: "Snapshots, not differences.",
        lessons: [
          { soon: "A commit is a snapshot", q: "What does Git actually save when you commit?" },
          { soon: "The three places a file lives", q: "Why does Git make you \"add\" before you commit?" },
          { soon: "Branches are just labels", q: "Why is making a branch instant, even in a huge project?" },
        ],
      },
      {
        title: "Working with others",
        blurb: "Remotes, merging and pull requests.",
        lessons: [
          { soon: "Push, pull and the remote", q: "What is \"origin\", and what does pull really do?" },
          { soon: "Merge or rebase?", q: "Two ways to combine work: when does each one bite?" },
          { soon: "Reading a conflict", q: "What is Git asking you when it stops with a conflict?" },
        ],
      },
      {
        title: "Undoing things",
        blurb: "Almost nothing is really lost.",
        lessons: [
          { soon: "Reset, revert, restore", q: "Three commands that undo: which one do you want?" },
          { soon: "The reflog safety net", q: "How do you get back a commit you think you deleted?" },
        ],
      },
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
    before: "How the web works, modules 1 and 2, or the same ideas from somewhere else.",
    after: "web",
    outcomes: [
      "Store passwords and keys the way the experts do",
      "Spot the common holes in a feature before it ships",
      "Decide what to protect first with a ten-minute threat model",
    ],
    modules: [
      {
        title: "Secrets",
        blurb: "Passwords, hashes and keys.",
        lessons: [
          { soon: "How passwords should be stored", q: "If your database leaks tomorrow, what should the attacker find?" },
          { soon: "Encryption in one diagram", q: "What's the difference between hiding, signing and hashing?" },
          { soon: "Where API keys leak", q: "How do secret keys end up on the internet, and how do you stop it?" },
        ],
      },
      {
        title: "Access",
        blurb: "Who can do what.",
        lessons: [
          { soon: "Authentication is not authorisation", q: "You know who someone is. Should they be allowed to do this?" },
          { soon: "Least privilege", q: "Why should every key and account be able to do as little as possible?" },
        ],
      },
      {
        title: "Attacks",
        blurb: "How apps actually get broken.",
        lessons: [
          { soon: "Injection, in every form", q: "Why do SQL injection, XSS and prompt injection share one cause?" },
          { soon: "Trusting other people's code", q: "What are you trusting when you install a package?" },
          { soon: "Threat modelling in ten minutes", q: "What could go wrong, and which of it matters most?" },
        ],
      },
    ],
  },
  {
    slug: "systems",
    title: "System design, plainly",
    short: "Systems",
    tagline: "How apps grow from one server to millions of people, and why they break on the way.",
    description:
      "A planned free course on system design: servers, databases, caches, queues and failure, explained with diagrams instead of buzzwords.",
    tone: "lilac",
    audience: "Developers who build features and want to understand the machine around them.",
    before: "How the web works, or a year of building web apps.",
    after: "web",
    outcomes: [
      "Sketch how a request flows through a real system",
      "Reason about speed with a few latency numbers",
      "Choose between a cache, a queue and a bigger database, and say why",
    ],
    modules: [
      {
        title: "One machine",
        blurb: "Before you scale anything, know what one server does.",
        lessons: [
          { soon: "Latency numbers worth knowing", q: "Why is reading from memory a million times faster than a network call?" },
          { soon: "What a database index does", q: "Why does one query take a second and a similar one a millisecond?" },
          { soon: "Where the time goes in a request", q: "Your page is slow. Where do you look first?" },
        ],
      },
      {
        title: "Many machines",
        blurb: "The parts every growing app ends up with.",
        lessons: [
          { soon: "Load balancers", q: "How do a thousand servers act like one website?" },
          { soon: "Caches and CDNs", q: "What should be stored closer to the user, and when does it go stale?" },
          { soon: "Queues and background jobs", q: "Why should some work happen after you've answered the user?" },
        ],
      },
      {
        title: "When things break",
        blurb: "Everything fails eventually. Good systems fail small.",
        lessons: [
          { soon: "Timeouts and retries", q: "How can retrying a failed request make an outage worse?" },
          { soon: "Copies and failover", q: "What happens to your data when a machine dies?" },
          { soon: "Rate limits", q: "How do you stop one user from taking the whole system down?" },
        ],
      },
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
export type Planned = { title: string; code: string; question: string };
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
      if (typeof slot !== "string") return void mod.entries.push({ kind: "soon", planned: { title: slot.soon, code, question: slot.q } });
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
