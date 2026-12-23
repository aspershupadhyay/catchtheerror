import type { Lesson } from "@/lib/courses";
import { ROOM, sheet } from "@/lib/drawings";
import { drawingsOf } from "@/lib/drawings/files";
import type { Mark } from "@/lib/pad";
import { placeOf } from "@/lib/plan";
import { SHEET, sketch } from "@/lib/sketches";
import { frame, PAPER, picture } from ".";
import { inner } from "./svg";

/** A lesson's small picture, for the cards in the contents lists and for sharing: its own "card" drawing, or the one it has in code,
 *  or the drawing of the part it's in until it has either. */
export function lessonCard(l: Lesson): { marks: readonly Mark[]; box: readonly [number, number, number, number] } {
  const own = drawingsOf(l.slug)?.card;
  if (own) {
    const { marks, top, height } = sheet(own.wide, `${l.slug}/card`);
    return { marks, box: [0, top, ROOM.card, height] };
  }
  const coded = picture(l.slug);
  if (coded) {
    const f = frame(l.slug);
    return { marks: coded, box: [f.x, f.y, PAPER.w, f.h] };
  }
  const { part, plan } = placeOf(l);
  return { marks: sketch(part.sketch ?? plan.sketch), box: [0, 0, SHEET.w, SHEET.h] };
}
export function lessonPicture(l: Lesson): { box: string; inner: string } {
  const { marks, box } = lessonCard(l);
  return { box: box.join(" "), inner: inner(marks) };
}
