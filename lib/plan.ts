import { COURSE_FILES } from "@/content/generated";
import type { CourseData, Game } from "@/lib/content-schema";
import { COURSES, LESSONS, type Lesson } from "@/lib/courses";
import { strata, type Rock } from "@/lib/dig/strata";

// A course's whole plan, written lessons and planned ones, in order, as layers of rock. Menus, search and the feed show
// only what's written (lib/courses.ts); the home page and the course pages show the full course, so they must also say
// which lessons are ready: those have an href, the others don't.

export type PlanLesson = { title: string; question: string; slug?: string; href?: string; play?: Game };
export type Layer = {
  /** where it is on the course page */
  id: string;
  title: string;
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
export type Plan = { slug: string; title: string; href: string; tagline: string; layers: Layer[]; ready: number; total: number };

export function planOf(slug: string): Plan {
  const def = COURSE_FILES[slug] as CourseData | undefined;
  const course = COURSES.find((c) => c.slug === slug);
  if (!def || !course) throw new Error(`no course "${slug}", or nothing written in it yet`);
  const rocks = strata(def.modules.map((m) => !!m.side));
  const layers = def.modules.map((m, i): Layer => {
    const lessons = m.lessons.map((slot): PlanLesson => {
      if (typeof slot !== "string") return { title: slot.planned, question: slot.question };
      const l = LESSONS.find((x) => x.slug === slot);
      if (!l) throw new Error(`${slug}: no lesson "${slot}"`);
      return { title: l.title, question: l.question, slug: l.slug, href: l.href, ...(l.play ? { play: l.play } : {}) };
    });
    return { id: `layer-${i + 1}`, title: m.title, blurb: m.blurb, says: m.says, dino: m.dino, side: !!m.side, rock: rocks[i], lessons, ready: lessons.filter((l) => l.href).length };
  });
  return {
    slug,
    title: def.title,
    href: course.href,
    tagline: def.tagline,
    layers,
    ready: layers.reduce((n, l) => n + l.ready, 0),
    total: layers.reduce((n, l) => n + l.lessons.length, 0),
  };
}

/** The layers on the way down, side tunnels left out. */
export const wayDown = (p: Plan) => p.layers.filter((l) => !l.side);

/** A lesson's place in its course: its layer, that layer's place in the plan, and which of its bones the lesson is. */
export function placeOf(l: Lesson) {
  const plan = planOf(l.course.slug);
  const layer = plan.layers.find((x) => x.lessons.some((y) => y.slug === l.slug))!;
  return { plan, layer, bone: layer.lessons.findIndex((x) => x.slug === l.slug) };
}

/** The course everybody starts with: the first one in content/library.json with anything written in it. */
export const mainPlan = () => planOf(COURSES[0].slug);
