import type { Game } from "@/lib/content-schema";
import { LESSONS } from "@/lib/courses";
import type { GameLinks } from "./game";

// Where the game leads: each fix is a lesson, found by the game it plays, so moving or renaming one never breaks the
// way through. The rest of the course is under the first layer.

const lesson = (play: Game) => {
  const l = LESSONS.find((x) => x.play === play);
  if (!l) throw new Error(`no lesson plays "${play}" (content/lessons)`);
  return l;
};
const [letters, order, memory] = (["letters", "order", "memory"] as const).map(lesson);

export const PLAY_LINKS: GameLinks = { letters: letters.href, order: order.href, memory: memory.href, home: "/", course: `${memory.course.href}#layer-2` };
export const PLAY_SLUGS: Record<Game, string> = { letters: letters.slug, order: order.slug, memory: memory.slug };
