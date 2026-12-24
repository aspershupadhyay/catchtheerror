import Once from "@/components/Once";
import type { Sketch as Name } from "@/lib/content-schema";
import { marks } from "@/lib/marks";
import { keep } from "@/lib/once";
import { SHEET } from "@/lib/sketches";

/** One of the drawings in lib/sketches.ts. It's in the page's HTML from the start and only there (lib/once.ts), and inks itself in as it
 *  scrolls into view (styles/draw.css). */
export default function Sketch({ name, className = "" }: { name: Name; className?: string }) {
  return <Once as="svg" k={keep(marks(name))} className={`sketch ${className}`} viewBox={`0 0 ${SHEET.w} ${SHEET.h}`} aria-hidden="true" />;
}
