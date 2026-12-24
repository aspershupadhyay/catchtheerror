import rows from "@/content/glossary.json" with { type: "json" };

// The glossary: one plain sentence for each word, then a second if it needs it. The words are content (content/glossary.json),
// so the Studio and the MCP server can add them along with the lesson that needs them. `lesson` is the lesson that teaches the
// idea properly, when there is one.
export const AREAS = ["AI", "Maths", "Web", "General"] as const;
export type TermRow = { term: string; area: (typeof AREAS)[number]; def: string; also?: string; lesson?: string };
export type Term = TermRow & { id: string };

/** a term's id, from its name */
export const termId = (term: string) => term.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const TERMS: readonly Term[] = (rows as TermRow[]).map((t) => ({ ...t, id: termId(t.term) }));

/** what's wrong with an entry, in words that say how to put it right */
export function checkTerm(t: TermRow): string[] {
  const at = `“${t?.term ?? "?"}”`;
  const out: string[] = [];
  if (typeof t?.term !== "string" || t.term.length < 2 || t.term.length > 48 || !termId(t.term)) return [`${at}: a word needs a name, 2 to 48 characters`];
  if (typeof t.def !== "string" || t.def.length < 20 || t.def.length > 260) out.push(`${at}: say what it means in a sentence or two, 20 to 260 characters`);
  else if (!/[.!?]$/.test(t.def)) out.push(`${at}: the meaning is a sentence, so it ends with a full stop`);
  if (t.also !== undefined && (typeof t.also !== "string" || t.also.length < 2 || t.also.length > 60)) out.push(`${at}: its other name (also) is one line of text, up to 60 characters`);
  if (!AREAS.includes(t.area)) out.push(`${at}: area is one of ${AREAS.join(", ")}`);
  return out;
}

/** the glossary with some entries added or changed, in order, and as it's written to its file */
export function withTerms(all: readonly TermRow[], more: readonly TermRow[]): TermRow[] {
  const by = new Map(all.map((t) => [termId(t.term), t]));
  for (const t of more) by.set(termId(t.term), { ...by.get(termId(t.term)), ...t });
  const key = (t: TermRow) => t.term.toLowerCase().replace(/[^a-z0-9]/g, "") || t.term;
  return [...by.values()].sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
}
/** one entry on a line, so two people adding words rarely touch the same one, and written just as the file already is, so that a new
 *  word changes one line and not all of them */
const line = (t: TermRow) => `  {${(["term", "area", "def", "also", "lesson"] as const).flatMap((k) => (t[k] === undefined ? [] : [`"${k}": ${JSON.stringify(t[k])}`])).join(", ")}}`;
export const termsFile = (all: readonly TermRow[]) => `[\n${all.map(line).join(",\n")}\n]\n`;
