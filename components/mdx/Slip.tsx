import type { ReactNode } from "react";
import { SlipLine } from "@/components/dig/SlipLine";
import Link from "@/components/SmartLink";
import copy from "@/content/game.json";
import { learn } from "@/lib/dig/brain";
import { NAMES } from "@/lib/dig/names";
import { TERMS } from "@/lib/glossary";

// The blocks a played lesson's notes are made of.

// <Slip says="They ate {doors}." note="…" />: {braces} mark the part that's wrong. stamp says somebody already had it.
export function Slip({ says, note, stamp }: { says: string; note?: string; stamp?: boolean }) {
  if (!says?.trim()) throw new Error("<Slip>: needs what the AI said in says");
  return (
    <figure className={stamp ? "slip-fig stamped" : "slip-fig"}>
      <div>
        <SlipLine says={says} />
        {stamp ? <span className="stamp">{copy.memory.stamp}</span> : null}
      </div>
      {note ? <figcaption>{note}</figcaption> : null}
    </figure>
  );
}

/** Slips beside the text of a played lesson: next to it on wide screens, above it on phones. */
export function Proof({ children }: { children: ReactNode }) {
  return <aside className="proof" aria-label="What it wrote">{children}</aside>;
}

// <Count of="names" />: a number counted from the names our AI reads, so no lesson can type one that goes out of date.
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
export function Count({ of, round }: { of: keyof typeof COUNTS; round?: boolean }) {
  if (!COUNTS[of]) throw new Error(`<Count of="${of}">: one of ${Object.keys(COUNTS).join(", ")}`);
  return <>{COUNTS[of]().toLocaleString("en", { maximumFractionDigits: round ? 0 : 1 })}</>;
}

// <Word id="token">tokens</Word>: a link to the word's meaning. An id we don't have stops the build.
export function Word({ id, children }: { id: string; children?: ReactNode }) {
  const t = TERMS.find((x) => x.id === id);
  if (!t) throw new Error(`<Word id="${id}">: no such glossary term (lib/glossary.ts)`);
  return <Link href={`/glossary#${id}`}>{children ?? t.term}</Link>;
}
