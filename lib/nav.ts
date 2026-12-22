import { LESSONS } from "@/lib/courses";
import type { Game } from "@/lib/content-schema";

// What the top of the page has to know about the library: which addresses are lessons you play, because there the menu
// gives way to where you are and the way to the notes. Worked out at build time and handed to a client component.

export type PlayedLessons = Record<string, Game>;
export const playedLessons = (): PlayedLessons => Object.fromEntries(LESSONS.flatMap((l) => (l.play ? [[l.href, l.play]] : [])));
