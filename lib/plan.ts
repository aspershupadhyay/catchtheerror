import library from "@/content/library.json";
import words from "@/content/words.json";
import { COURSE_FILES } from "@/content/generated";
import { before, type CourseData, type FieldData, type GoalData, type Sketch } from "@/lib/content-schema";
import { COURSES, lessonBySlug, type Lesson } from "@/lib/courses";
import { fill } from "@/lib/words";

// The whole library as a visitor sees it: every field, every course in it with its full plan, written lessons and
// planned ones, and the goals that lead through them. Menus, search and the feed show only what's written
// (lib/courses.ts); the pages built from this file show everything, so they must say what's ready: a lesson that is has
// an href, and a course with any is `open`.
//
// Nothing here knows how many fields or courses there are. A new one is a new file in content/, and every page, the
// sitemap, the search index and the structured data pick it up.

export type PlanLesson = { title: string; question: string; /** minutes to read, once it's written */ minutes?: number; slug?: string; href?: string };
/** a lesson that lives in another course: `course` is that one's name, or the short one if it's long */
export type BorrowedLesson = PlanLesson & { course: string };
export type PlanPart = {
  /** where it is on the course page */
  id: string;
  n: number;
  /** the topic: "Transformers" */
  title: string;
  blurb: string;
  /** a drawing of its own, if it has one */
  sketch?: Sketch;
  /** the course goes on without it */
  side: boolean;
  lessons: PlanLesson[];
  /** lessons of other courses that belong here too. They aren't counted in the course's total: they're counted at home */
  also: BorrowedLesson[];
  /** minutes to read everything written in it, borrowed lessons included */
  minutes: number;
  ready: number;
};
export type Plan = Pick<CourseData, "slug" | "title" | "short" | "tagline" | "description" | "outcomes" | "start" | "sketch"> & {
  href: string;
  field: FieldData;
  parts: PlanPart[];
  /** the courses to take before this one, and those with everything they need, from the very beginning */
  needs: { title: string; href: string }[];
  path: { title: string; href: string }[];
  /** lessons written, and lessons in the plan */
  ready: number;
  total: number;
  /** it has something to read */
  open: boolean;
  /** put away: it has a page, and nothing lists it */
  archived: boolean;
  /** the first written lesson */
  first?: PlanLesson;
};

const FILES = COURSE_FILES as Record<string, CourseData>;
const FIELD_LIST: readonly FieldData[] = library.fields;
const GOAL_LIST: readonly GoalData[] = library.goals;

const listed = (slug: string) => !FILES[slug].archived;
const link = (slug: string) => ({ title: FILES[slug].title, href: `/learn/${slug}` });

function build(slug: string): Plan {
  const def = FILES[slug];
  const parts = def.modules.map((m, n): PlanPart => {
    const written = (s: string) => {
      const l = lessonBySlug(s);
      if (!l) throw new Error(`${slug}: no lesson "${s}"`);
      return { title: l.title, question: l.question, minutes: l.minutes, slug: l.slug, href: l.href, course: l.course.title.length > 14 ? FILES[l.course.slug].short : l.course.title };
    };
    const slots = def.archived ? m.lessons.filter((x) => typeof x === "string") : m.lessons; // nobody's going to write the rest
    const lessons = slots.map((slot): PlanLesson => {
      if (typeof slot !== "string") return { title: slot.planned, question: slot.question };
      const { course: _, ...own } = written(slot);
      return own;
    });
    const also = (m.also ?? []).map(written);
    const part = { id: `part-${n + 1}`, n: n + 1, title: m.title, blurb: m.blurb, sketch: m.sketch, side: !!m.side, lessons, also, minutes: [...lessons, ...also].reduce((n, l) => n + (l.minutes ?? 0), 0), ready: lessons.filter((l) => l.href).length };
    return part;
  }).filter((p) => !def.archived || p.lessons.length + p.also.length);
  const all = parts.flatMap((l) => l.lessons);
  const first = all.find((l) => l.href);
  return {
    slug,
    title: def.title,
    short: def.short,
    tagline: def.tagline,
    description: def.description,
    outcomes: def.outcomes,
    start: def.start,
    needs: (def.needs ?? []).filter(listed).map(link),
    path: before(slug, FILES).filter(listed).map(link),
    sketch: def.sketch,
    href: `/learn/${slug}`,
    field: FIELD_LIST.find((f) => f.slug === def.field)!, // checked by checkLibrary
    parts,
    ready: parts.reduce((n, l) => n + l.ready, 0),
    total: all.length,
    open: !!first,
    archived: !!def.archived,
    first,
  };
}

/** Every course that has a page, archived ones too. */
export const ALL_PLANS: readonly Plan[] = library.courses.map(build);
/** Every course in the library, in its order, whether or not anything in it is written yet. */
export const PLANS = ALL_PLANS.filter((p) => !p.archived);
/** The courses with something to read. */
export const OPEN = PLANS.filter((p) => p.open);
/** The ones still being planned. */
export const PLANNED = PLANS.filter((p) => !p.open);
/** The fields with a course in them, each with its courses, open ones first. */
export const FIELDS = FIELD_LIST.map((f) => ({ ...f, courses: PLANS.filter((p) => p.field.slug === f.slug).sort((a, b) => Number(b.open) - Number(a.open)) })).filter((f) => f.courses.length);
/** The reasons to be here, each with its courses in the order to take them. */
export const GOALS = GOAL_LIST.map((g) => ({ ...g, courses: g.courses.filter(listed).map((slug) => planOf(slug)) })).filter((g) => g.courses.length);
/** Written and planned lessons across the library. */
export const TOTALS = { ready: PLANS.reduce((n, p) => n + p.ready, 0), total: PLANS.reduce((n, p) => n + p.total, 0), courses: PLANS.length };

export function planOf(slug: string): Plan {
  const p = ALL_PLANS.find((x) => x.slug === slug);
  if (!p) throw new Error(`no course "${slug}"`);
  return p;
}

/** A course's written lessons as stops, for the button that opens it. */
export const stopsOf = (p: Plan) => p.parts.flatMap((x) => x.lessons.flatMap((l) => (l.href && l.slug ? [{ slug: l.slug, title: l.title, href: l.href, minutes: l.minutes ?? 1 }] : [])));

/** A lesson's place in its course: its part, and where it comes in that part. */
export function placeOf(l: Lesson) {
  const plan = planOf(l.course.slug);
  const part = plan.parts.find((x) => x.lessons.some((y) => y.slug === l.slug))!;
  return { plan, part, at: part.lessons.findIndex((x) => x.slug === l.slug) };
}

/** The course somebody new is pointed at: the first one in content/library.json with anything written in it. */
export const mainPlan = () => planOf(COURSES[0].slug);
/** The subject it's in, with every course in the order to take them: what the home page opens with. */
export const mainField = () => {
  const { field } = mainPlan();
  const courses = PLANS.filter((p) => p.field.slug === field.slug);
  return { ...field, courses, ready: courses.reduce((n, p) => n + p.ready, 0) };
};
/** Where to go when a course is finished: the first open one that asks for it, or else the next open one in its subject. */
export const nextCourse = (p: Plan) => {
  const later = OPEN.slice(OPEN.indexOf(p) + 1).filter((x) => x.field.slug === p.field.slug);
  return later.find((x) => x.needs.some((n) => n.href === p.href)) ?? later[0];
};
/** "8 lessons", "17 of 49 lessons ready" or "30 lessons planned": how much of a course there is */
export const progressOf = (p: Plan) => fill(!p.open ? words.library.plan : p.ready === p.total ? words.library.all : words.library.ready, { ready: p.ready, total: p.total });
