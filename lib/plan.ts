import library from "@/content/library.json";
import { COURSE_FILES } from "@/content/generated";
import type { CourseData, FieldData, Game, GoalData } from "@/lib/content-schema";
import { COURSES, LESSONS, type Lesson } from "@/lib/courses";
import { bandRock, strata, type Rock } from "@/lib/dig/strata";

// The whole library as a visitor sees it: every field, every course in it with its full plan, written lessons and
// planned ones, and the goals that lead through them. Menus, search and the feed show only what's written
// (lib/courses.ts); the pages built from this file show everything, so they must say what's ready: a lesson that is has
// an href, and a course with any is `open`.
//
// Nothing here knows how many fields or courses there are. A new one is a new file in content/, and every page, the
// sitemap, the search index and the structured data pick it up.

export type PlanLesson = { title: string; question: string; /** minutes to read, once it's written */ minutes?: number; slug?: string; href?: string; play?: Game };
export type Layer = {
  /** where it is on the course page */
  id: string;
  /** the topic: "Transformers" */
  title: string;
  /** what's wrong with our AI until you've done it: "It loses the thread" */
  fault?: string;
  blurb: string;
  /** what the AI says at this depth, {wrong parts} in braces */
  says?: string;
  /** who's buried in it; a layer without one holds you */
  dino?: string;
  /** a side tunnel, off the way down */
  side: boolean;
  rock: Rock;
  lessons: PlanLesson[];
  ready: number;
};
export type Plan = Pick<CourseData, "slug" | "title" | "short" | "tagline" | "description" | "outcomes" | "start" | "dino"> & {
  href: string;
  field: FieldData;
  /** the colour of its band wherever courses are listed */
  rock: Rock;
  layers: Layer[];
  /** lessons written, and lessons in the plan */
  ready: number;
  total: number;
  /** it has something to read */
  open: boolean;
  /** the first written lesson */
  first?: PlanLesson;
};

const FILES = COURSE_FILES as Record<string, CourseData>;
const FIELD_LIST: readonly FieldData[] = library.fields;
const GOAL_LIST: readonly GoalData[] = library.goals;

function build(slug: string, i: number): Plan {
  const def = FILES[slug];
  const rocks = strata(def.modules.map((m) => !!m.side));
  const layers = def.modules.map((m, n): Layer => {
    const lessons = m.lessons.map((slot): PlanLesson => {
      if (typeof slot !== "string") return { title: slot.planned, question: slot.question };
      const l = LESSONS.find((x) => x.slug === slot);
      if (!l) throw new Error(`${slug}: no lesson "${slot}"`);
      return { title: l.title, question: l.question, minutes: l.minutes, slug: l.slug, href: l.href, ...(l.play ? { play: l.play } : {}) };
    });
    return {
      id: `layer-${n + 1}`,
      title: m.title,
      fault: m.fault,
      blurb: m.blurb,
      says: m.says,
      // the lessons you play dig up you; any other layer without an animal of its own holds the course's
      dino: m.dino ?? (lessons.some((l) => l.play) ? undefined : def.dino),
      side: !!m.side,
      rock: rocks[n],
      lessons,
      ready: lessons.filter((l) => l.href).length,
    };
  });
  const all = layers.flatMap((l) => l.lessons);
  const first = all.find((l) => l.href);
  return {
    slug,
    title: def.title,
    short: def.short,
    tagline: def.tagline,
    description: def.description,
    outcomes: def.outcomes,
    start: def.start,
    dino: def.dino,
    href: `/learn/${slug}`,
    field: FIELD_LIST.find((f) => f.slug === def.field)!, // checked by checkLibrary
    rock: bandRock(i),
    layers,
    ready: layers.reduce((n, l) => n + l.ready, 0),
    total: all.length,
    open: !!first,
    first,
  };
}

/** Every course in the library, in its order, whether or not anything in it is written yet. */
export const PLANS: readonly Plan[] = library.courses.map(build);
/** The courses with something to read. */
export const OPEN = PLANS.filter((p) => p.open);
/** The ones still being planned. */
export const PLANNED = PLANS.filter((p) => !p.open);
/** The fields with a course in them, each with its courses, open ones first. */
export const FIELDS = FIELD_LIST.map((f) => ({ ...f, courses: PLANS.filter((p) => p.field.slug === f.slug).sort((a, b) => Number(b.open) - Number(a.open)) })).filter((f) => f.courses.length);
/** The reasons to be here, each with its courses in the order to take them. */
export const GOALS = GOAL_LIST.map((g) => ({ ...g, courses: g.courses.map((slug) => planOf(slug)) }));
/** Written and planned lessons across the library. */
export const TOTALS = { ready: PLANS.reduce((n, p) => n + p.ready, 0), total: PLANS.reduce((n, p) => n + p.total, 0), courses: PLANS.length };

export function planOf(slug: string): Plan {
  const p = PLANS.find((x) => x.slug === slug);
  if (!p) throw new Error(`no course "${slug}"`);
  return p;
}

/** The layers on the way down, side tunnels left out. */
export const wayDown = (p: Plan) => p.layers.filter((l) => !l.side);

/** A lesson's place in its course: its layer, that layer's place in the plan, and which of its bones the lesson is. */
export function placeOf(l: Lesson) {
  const plan = planOf(l.course.slug);
  const layer = plan.layers.find((x) => x.lessons.some((y) => y.slug === l.slug))!;
  return { plan, layer, bone: layer.lessons.findIndex((x) => x.slug === l.slug) };
}

/** The course somebody new is pointed at: the first one in content/library.json with anything written in it. */
export const mainPlan = () => planOf(COURSES[0].slug);
