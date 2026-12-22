import { learn } from "@/lib/dig/brain";
import { NAMES } from "@/lib/dig/names";

// Numbers a lesson says about the names our AI reads. They're counted here, for the page (<Count of="names" />) and its
// Markdown copy, so nobody can type one that goes out of date.

const all = NAMES.join("");
const share = (list: ArrayLike<string>, letter: string) => (100 * Array.from(list).filter((x) => x === letter).length) / list.length;
const COUNTS = {
  names: () => NAMES.length,
  letters: () => all.length,
  /** % of all letters that are A */
  a: () => share(all, "a"),
  /** % of the letters after an H that are A */
  ha: () => Math.round(share(learn(1).get("h")!.filter((x) => x !== "."), "a")),
};
export type Counted = keyof typeof COUNTS;

export function counted(of: Counted, round = false): string {
  if (!COUNTS[of]) throw new Error(`<Count of="${of}">: one of ${Object.keys(COUNTS).join(", ")}`);
  return COUNTS[of]().toLocaleString("en", { maximumFractionDigits: round ? 0 : 1 });
}
