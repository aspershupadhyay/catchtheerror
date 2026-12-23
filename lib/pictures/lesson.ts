import type { Lesson } from "@/lib/courses";
import { placeOf } from "@/lib/plan";
import { SHEET, sketch } from "@/lib/sketches";
import { inner, picture, pictureInner, view } from ".";

/** What to show for a lesson: its own picture, or the drawing of the part it's in until it has one. */
export function lessonPicture(l: Lesson): { box: string; inner: string } {
  if (picture(l.slug)) return { box: view(l.slug), inner: pictureInner(l.slug) };
  const { part, plan } = placeOf(l);
  return { box: `0 0 ${SHEET.w} ${SHEET.h}`, inner: inner(sketch(part.sketch ?? plan.sketch)) };
}
