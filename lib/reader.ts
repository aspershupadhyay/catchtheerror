import type { ReaderData } from "@/components/reader/types";
import type { Lesson } from "@/lib/courses";
import { written } from "@/lib/courses";

// What the chapter reader shows around one lesson: its course's parts and written lessons as the contents, each with
// its drawing for the preview card, and the lessons either side. All of it comes from the library (content/).
export const figureFor = (slug: string, cover: unknown) =>
  cover ? { light: `/covers/fig-${slug}-light.svg`, dark: `/covers/fig-${slug}-dark.svg` } : null;

export function readerData(l: Lesson): ReaderData {
  const c = l.course;
  const prev = c.lessons[l.index - 1];
  const next = c.lessons[l.index + 1];
  return {
    name: c.title,
    nameHref: c.href,
    groups: c.modules
      .map((m) => ({
        title: m.title,
        entries: written(m).map((x) => ({
          slug: x.slug,
          href: x.href,
          title: x.title,
          number: `Lesson_${String(x.index + 1).padStart(3, "0")}`,
          figure: figureFor(x.slug, x.cover),
        })),
      }))
      .filter((g) => g.entries.length),
    current: l.slug,
    group: l.module.title,
    title: l.title,
    prev: prev ? { href: prev.href, title: prev.title } : null,
    next: next ? { href: next.href, title: next.title } : null,
  };
}
