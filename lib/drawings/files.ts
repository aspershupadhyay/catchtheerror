import { DRAWING_FILES } from "@/content/generated-drawings";
import type { Drawings } from "./spec";

/** a lesson's own drawings (content/drawings/<slug>.json), if it has them. check.ts says what they must be */
export const drawingsOf = (slug: string) => DRAWING_FILES[slug] as Drawings | undefined;
