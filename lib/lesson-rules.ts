// The house rules for a lesson's text, and the building blocks a lesson can use. Pure functions, no imports: the build
// (lib/studio.ts), the studio's editor in the browser and the MCP server in the Worker all check a lesson the same way.

/** The interactive tools a lesson can embed. Each is a React component in components/mdx/Calculators.tsx. */
export const LABS = ["CompoundingCalc", "TokenCost", "LeadCheck", "UrlAnatomy", "BlastRadius"] as const;

/** Everything a lesson's text can contain beyond plain Markdown, with a snippet to insert. */
export const BLOCKS = [
  { name: "Section", tag: "##", use: "A numbered section heading. Two to five per lesson.", snippet: "## A plain claim about the idea\n\n" },
  { name: "Key idea", tag: "Key", use: "The one sentence to remember from a section.", snippet: "<Key>The one sentence a reader should remember.</Key>\n\n" },
  { name: "Common belief", tag: "Mistake", use: "The belief the lesson corrects, then why it's wrong.", snippet: '<Mistake title="“The belief, in the reader’s words.”">\nWhy it seems right, and what is actually true.\n</Mistake>\n\n' },
  { name: "Do this instead", tag: "Fix", use: "A short checklist the reader can act on.", snippet: '<Fix title="Do this instead">\n1. First step.\n2. Second step.\n</Fix>\n\n' },
  { name: "Note", tag: "Note", use: "A caveat that would break the flow in the main text.", snippet: "<Note>\nA caveat or a detail for the curious.\n</Note>\n\n" },
  { name: "Figure", tag: "Figure", use: "A diagram, table or code sample with a caption.", snippet: '<Figure caption="What the reader is looking at.">\n\n```text\n...\n```\n\n</Figure>\n\n' },
  { name: "Code", tag: "```", use: "A code block; name the language after the fence.", snippet: "```bash\n# a command the reader can run\n```\n\n" },
  {
    name: "Check question",
    tag: "Quiz",
    use: "One question near the end. answer is the 0-based index of the right option.",
    snippet: '<Quiz\n  question="A question that needs the lesson to answer?"\n  options={[\n    "A tempting wrong answer",\n    "The right answer",\n    "Another wrong answer",\n  ]}\n  answer={1}\n  explain="Why the right answer is right."\n/>\n\n',
  },
  { name: "Sources", tag: "Sources", use: "At least two, one per line: who, a linked title, the year, and what it supports.", snippet: "<Sources>\n- Author, [Title](https://example.com) (2026): what it supports.\n- Author, [Title](https://example.com) (2026): what it supports.\n</Sources>\n" },
] as const;

export type Rule = { id: string; label: string; ok: boolean; hint: string };

export function lessonStats(body: string) {
  const text = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_`>[\]()]/g, " ");
  const words = text.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;
  const src = body.match(/<Sources>([\s\S]*?)<\/Sources>/)?.[1] ?? "";
  return {
    words,
    sections: (body.match(/^## /gm) ?? []).length,
    sources: src.split("\n").filter((x) => /^\s*-\s/.test(x)).length,
    links: (src.match(/\]\(https:\/\//g) ?? []).length,
    quizzes: (body.match(/<Quiz\b/g) ?? []).length,
    labs: (body.match(new RegExp(`<(${LABS.join("|")})\\b`, "g")) ?? []).length,
    keys: (body.match(/<Key>/g) ?? []).length,
    mistakes: (body.match(/<Mistake\b/g) ?? []).length,
  };
}

/** A lesson's text and settings against the house rules (LEARN.md). Every rule says how to pass it. */
export function houseRules(meta: { description?: string; minutes?: number; cover?: unknown }, body: string): Rule[] {
  const s = lessonStats(body);
  const reading = s.words / 200; // minutes at an unhurried pace, before the labs and the quiz
  return [
    { id: "description", label: "Description fits search results", ok: (meta.description ?? "").length > 0 && (meta.description ?? "").length <= 160, hint: "Keep the description under 160 characters." },
    { id: "sections", label: "Split into sections", ok: s.sections >= 2 && s.sections <= 9, hint: "Use two to nine ## headings, each a plain claim." },
    { id: "belief", label: "Corrects a common belief", ok: s.mistakes >= 1, hint: "Add a Common belief block for the myth this lesson fixes." },
    { id: "key", label: "Has a key idea", ok: s.keys >= 1, hint: "Add a Key idea: the sentence to remember." },
    { id: "touch", label: "Something to touch", ok: s.labs >= 1 || /<Figure\b|```(text|bash|http)/.test(body), hint: "Add a lab, a figure or a command the reader can run." },
    { id: "quiz", label: "Ends with a check question", ok: s.quizzes >= 1, hint: "Add one Check question near the end." },
    { id: "sources", label: "At least two sources", ok: s.sources >= 2 && s.links >= 1, hint: "List two or more sources in a Sources block, linked where they're online." },
    { id: "time", label: "Stated time matches the text", ok: !!meta.minutes && reading <= meta.minutes * 1.25, hint: `About ${Math.max(1, Math.round(reading))} min of reading: set minutes to match.` },
    { id: "cover", label: "Has its own cover", ok: !!meta.cover, hint: "Pick a drawing, a colour and two short lines for the cover." },
  ];
}
