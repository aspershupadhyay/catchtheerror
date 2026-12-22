// The house rules for a lesson's text, the building blocks it can use, and the templates that say which blocks come in
// which order. Pure functions, no imports: the build
// (lib/studio.ts), the studio's editor in the browser and the MCP server in the Worker all check a lesson the same way.

/** The interactive tools a lesson can embed. Each is a React component in components/mdx/Calculators.tsx. */
export const LABS = ["CompoundingCalc", "TokenCost", "LeadCheck", "UrlAnatomy", "BlastRadius", "TemperatureDial"] as const;

/** Visual blocks from the lesson kit (components/mdx/kit): each counts as something to look at or touch. */
export const VISUALS = ["Flow", "Runs", "Pieces", "LineChart", "Bars", "DataTable", "Formula", "Steps", "Compare", "Stats", "CodeTabs"] as const;

/** Everything a lesson's text can contain beyond plain Markdown, with a snippet to insert. */
export const BLOCKS = [
  {
    name: "True story",
    tag: "Story",
    use: "Something real that happened because of this idea, to open the lesson. It needs a date and a source; never invent one.",
    snippet: '<Story when="4 October 2021" source="Who says so" href="https://example.com">\nWhat happened, in three or four sentences, and why somebody should care.\n</Story>\n\n',
  },
  {
    name: "Guess first",
    tag: "Guess",
    use: "The reader commits to an answer before you explain. A number on a slider (min, max, unit, answer), or options with the 0-based answer.",
    snippet: '<Guess\n  question="Out of 100 tries, how many work?"\n  min={0}\n  max={100}\n  answer={36}\n  explain="Why it\'s that number, in a sentence or two."\n/>\n\n',
  },
  {
    name: "Who talks to whom",
    tag: "Flow",
    use: "An animated exchange between two to four parts: requests, lookups, tool calls, handoffs. from and to are 0-based lanes; bad marks the step that goes wrong.",
    snippet:
      '<Flow\n  label="What happens, in order"\n  lanes={["You", "The server"]}\n  steps={[\n    { from: 0, to: 1, says: "The first message" },\n    { from: 1, to: 0, says: "What comes back" },\n  ]}\n  caption="What to notice."\n/>\n\n',
  },
  {
    name: "Run it 100 times",
    tag: "Runs",
    use: "A hundred tries at something with a chance of going wrong at each step, animated. each is the % chance a step works.",
    snippet: '<Runs each={95} steps={20} what="agents" caption="What to notice." />\n\n',
  },
  {
    name: "Cut into pieces",
    tag: "Pieces",
    use: "Text that comes apart into its pieces: tokens, the parts of an address, a file path.",
    snippet: '<Pieces\n  label="What the model gets"\n  rows={[{ cut: ["un", "believ", "able"], note: "3 tokens" }]}\n  caption="How it was cut, and by what."\n/>\n\n',
  },
  {
    name: "At work",
    tag: "AtWork",
    use: "Where somebody uses this in a real job, with the thing they'd do. One or two short paragraphs.",
    snippet: "<AtWork>\nWho runs into this, and what they do about it.\n</AtWork>\n\n",
  },
  {
    name: "Section",
    tag: "##",
    use: "A numbered section heading. Two to five per lesson.",
    snippet: "## A plain claim about the idea\n\n",
  },
  {
    name: "Key idea",
    tag: "Key",
    use: "The one sentence to remember from a section.",
    snippet: "<Key>The one sentence a reader should remember.</Key>\n\n",
  },
  {
    name: "Common belief",
    tag: "Mistake",
    use: "The belief the lesson corrects, then why it's wrong.",
    snippet: '<Mistake title="“The belief, in the reader’s words.”">\nWhy it seems right, and what is actually true.\n</Mistake>\n\n',
  },
  {
    name: "Do this instead",
    tag: "Fix",
    use: "A short checklist the reader can act on.",
    snippet: '<Fix title="Do this instead">\n1. First step.\n2. Second step.\n</Fix>\n\n',
  },
  {
    name: "Note",
    tag: "Note",
    use: "A caveat that would break the flow in the main text.",
    snippet: "<Note>\nA caveat or a detail for the curious.\n</Note>\n\n",
  },
  {
    name: "Figure",
    tag: "Figure",
    use: "A drawing readers can open full size. The caption wipes in under it in the enlarged view.",
    snippet: '<Figure caption="What the reader is looking at.">\n\n```text\n...\n```\n\n</Figure>\n\n',
  },
  {
    name: "Code",
    tag: "```",
    use: "A code block. After the language: file=name.py for a file name, mark=4 or mark=2-3 to light lines. An ```output fence right after it shows what it prints; ```diff shows changes; ```console shows $ commands and what came back.",
    snippet: "```python file=example.py mark=2\nscores = [3.2, 2.1]\nprint(max(scores))\n```\n\n```output\n3.2\n```\n\n",
  },
  {
    name: "Code tabs",
    tag: "CodeTabs",
    use: "Several versions of one example, one shown at a time. Each tab is a fence; an output fence after one belongs to it.",
    snippet: "<CodeTabs>\n\n```python file=one.py\nprint(1)\n```\n\n```python file=two.py\nprint(2)\n```\n\n</CodeTabs>\n\n",
  },
  {
    name: "Worked table",
    tag: "DataTable",
    use: "Numbers worked through: right-aligned, one column drawn as bars (bar = its index, values in %), one row lit (mark), an optional total row.",
    snippet:
      '<DataTable\n  cols={["Option", "Score", "Share"]}\n  rows={[\n    ["A", "3.2", "64.1%"],\n    ["B", "2.1", "21.3%"],\n  ]}\n  bar={2}\n  mark={0}\n  caption="What the reader is looking at."\n/>\n\n',
  },
  {
    name: "Line chart",
    tag: "LineChart",
    use: "Something changing over a range. One line in the course colour, more in grey, one note on the moment that matters. Add example when the numbers are placeholders.",
    snippet:
      '<LineChart\n  data={[[0, 4], [5, 2.6], [10, 2.1]]}\n  x="step"\n  y="loss"\n  note={{ at: 5, text: "What happened here" }}\n  caption="What the line shows."\n  source="Where the numbers come from"\n/>\n\n',
  },
  {
    name: "Score bars",
    tag: "Bars",
    use: "Scores side by side. Give each row a ci (its ± error range) and the chart says in words whether the lead is real.",
    snippet:
      '<Bars\n  rows={[\n    { label: "Model A", value: 71.2, ci: 2.1 },\n    { label: "Model B", value: 69.8, ci: 2.3 },\n  ]}\n  unit="%"\n  caption="What was measured."\n  source="Where the scores come from"\n/>\n\n',
  },
  {
    name: "Formula",
    tag: "Formula",
    use: 'Maths, typeset. Wrap parts in \\class{k1}{…} or \\class{k2}{…} to colour them, and explain each in keys, in order. <M tex="…" /> puts maths inside a sentence.',
    snippet:
      '<Formula\n  tex="y = \\class{k1}{a} x + \\class{k2}{b}"\n  keys={["What the first coloured part means.", "What the second means."]}\n/>\n\n',
  },
  {
    name: "Step-through",
    tag: "Steps",
    use: "A process one step at a time, with Back and Next.",
    snippet:
      '<Steps label="What this walks through">\n<Step title="First">\nWhat happens first.\n</Step>\n<Step title="Then">\nWhat happens next.\n</Step>\n</Steps>\n\n',
  },
  {
    name: "Checkpoint",
    tag: "Checkpoint",
    use: "A one-tap question between sections, so the reader knows the idea landed. Counted in the rail. answer is the 0-based index.",
    snippet:
      '<Checkpoint\n  question="A quick question about the section above?"\n  options={["The right answer", "A tempting wrong one"]}\n  answer={0}\n  explain="Why, in one or two sentences."\n/>\n\n',
  },
  {
    name: "Compare",
    tag: "Compare",
    use: "Two options side by side, on the same points, so the difference is the only thing that changes.",
    snippet:
      '<Compare>\n<Side title="The first way">\nHow it works and what it costs.\n</Side>\n<Side title="The second way">\nThe same points, for this one.\n</Side>\n</Compare>\n\n',
  },
  {
    name: "Mistake and fix",
    tag: "Pair",
    use: "A mistake and its fix side by side.",
    snippet:
      '<Pair>\n<Mistake title="“The mistake, in the reader’s words.”">\nWhy it goes wrong.\n</Mistake>\n<Fix title="Do this instead">\nThe fix.\n</Fix>\n</Pair>\n\n',
  },
  {
    name: "Big numbers",
    tag: "Stats",
    use: "Only when the number is the point. Each says where it comes from.",
    snippet:
      '<Stats>\n<Stat value="64%" label="What the number is" source="Where it comes from" />\n<Stat value="1.6%" label="What this one is" source="Where it comes from" />\n</Stats>\n\n',
  },
  {
    name: "Glossary word",
    tag: "Term",
    use: 'A glossary word, numbered and explained in the margin: <Term id="token">tokens</Term>. The id must be in the glossary.',
    snippet: '<Term id="token">tokens</Term>',
  },
  {
    name: "Margin definition",
    tag: "Def",
    use: 'A word explained in the margin for this lesson only: <Def d="What it means, in one sentence.">word</Def>.',
    snippet: '<Def d="What it means, in one sentence.">word</Def>',
  },
  {
    name: "Check question",
    tag: "Quiz",
    use: "One question near the end. answer is the 0-based index of the right option.",
    snippet:
      '<Quiz\n  question="A question that needs the lesson to answer?"\n  options={[\n    "A tempting wrong answer",\n    "The right answer",\n    "Another wrong answer",\n  ]}\n  answer={1}\n  explain="Why the right answer is right."\n/>\n\n',
  },
  {
    name: "What the AI said",
    tag: "Slip",
    use: "The AI's own words on a slip of paper. {braces} put a red caret under the part that's wrong; note is the line under it.",
    snippet: '<Slip says="They ate {doors}." note="What went wrong here." />\n\n',
  },
  {
    name: "Sources",
    tag: "Sources",
    use: "At least two, one per line: who, a linked title, the year, and what it supports.",
    snippet:
      "<Sources>\n- Author, [Title](https://example.com) (2026): what it supports.\n- Author, [Title](https://example.com) (2026): what it supports.\n</Sources>\n",
  },
] as const;

/**
 * The kinds of lesson. Each is a fixed order of parts, so every lesson of a kind goes the same way and a new one is
 * only new words. `any` lists the blocks that count as that part.
 */
export type Part = { id: string; label: string; ask: string; any: readonly string[]; snippet: readonly string[] };
const SEEN = [...VISUALS, ...LABS, "Figure"];
const PART = {
  story: { id: "story", label: "Something that really happened", ask: "Open with a true story, dated and sourced.", any: ["Story"], snippet: ["Story"] },
  guess: { id: "guess", label: "The reader guesses first", ask: "Ask for a guess before you explain anything.", any: ["Guess"], snippet: ["Guess"] },
  see: { id: "see", label: "Watch it or try it", ask: "Add something that moves, a chart or a tool to try.", any: SEEN, snippet: ["##", "Flow"] },
  why: { id: "key", label: "The one idea to keep", ask: "Add a Key idea: the sentence to remember.", any: ["Key"], snippet: ["##", "Key", "Mistake"] },
  code: { id: "code", label: "Code that runs, and what it prints", ask: "Show code the reader can run, with its output.", any: ["```"], snippet: ["##", "```"] },
  fix: { id: "fix", label: "What to do about it", ask: "Add a Do this instead checklist.", any: ["Fix"], snippet: ["##", "Fix"] },
  work: { id: "work", label: "Where you'd use it", ask: "Say who uses this in a real job, and for what.", any: ["AtWork"], snippet: ["AtWork"] },
  quiz: { id: "quiz", label: "Ends with a check question", ask: "Add one Check question near the end.", any: ["Quiz"], snippet: ["Quiz"] },
  sources: { id: "sources", label: "At least two sources", ask: "List two or more sources in a Sources block, linked where they're online.", any: ["Sources"], snippet: ["Sources"] },
} satisfies Record<string, Part>;
export const TEMPLATES = {
  idea: { name: "Explain an idea", use: "How something works: softmax, DNS, tokens.", parts: [PART.story, PART.guess, PART.see, PART.why, PART.work, PART.quiz, PART.sources] },
  build: { name: "Make something", use: "The reader writes or runs code and ends up with a thing that works.", parts: [PART.story, PART.guess, PART.code, PART.why, PART.work, PART.quiz, PART.sources] },
  case: { name: "What went wrong", use: "A real failure, taken apart, and how to stop it happening again.", parts: [PART.story, PART.guess, PART.see, PART.why, PART.fix, PART.quiz, PART.sources] },
  play: { name: "Play it", use: "A game built in code, with short notes underneath. The game is the guess, so the text only needs sources.", parts: [PART.sources] },
} as const satisfies Record<string, { name: string; use: string; parts: readonly Part[] }>;
export type TemplateName = keyof typeof TEMPLATES;

/** where a block first appears in a lesson's text, or -1 */
const first = (body: string, tag: string) => (tag === "```" ? body.search(/^```(?!output|text|diff)/m) : body.search(new RegExp(`<${tag}\\b`)));
const where = (body: string, part: Part) => Math.min(...part.any.map((t) => first(body, t)).map((i) => (i < 0 ? Infinity : i)));

/** A new lesson of this kind, with every part in place and nothing written yet. */
export function starter(kind: TemplateName) {
  const block = (tag: string) => BLOCKS.find((b) => b.tag === tag)!.snippet;
  return TEMPLATES[kind].parts.flatMap((p) => p.snippet.map(block)).join("");
}

// The example sentences the blocks come with, so one that nobody replaced can be found again
const EXAMPLES = [
  "[Title](https://example.com)",
  ...BLOCKS.flatMap((b) => b.snippet.split(/["\n]|<[^>]*>/)).map((x) => x.trim()).filter((x) => x.length > 18 && /^[A-Z][a-z]* .* /.test(x)),
];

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
    checkpoints: (body.match(/<Checkpoint\b/g) ?? []).length,
    labs: (body.match(new RegExp(`<(${LABS.join("|")})\\b`, "g")) ?? []).length,
    visuals: (body.match(new RegExp(`<(${VISUALS.join("|")})\\b`, "g")) ?? []).length,
    keys: (body.match(/<Key>/g) ?? []).length,
    mistakes: (body.match(/<Mistake\b/g) ?? []).length,
  };
}

type Meta = { description?: string; minutes?: number; cover?: unknown; play?: unknown; template?: string };
/** A lesson's text and settings against the house rules (CURRICULUM.md). Every rule says how to pass it. */
export function houseRules(meta: Meta, body: string): Rule[] {
  const s = lessonStats(body);
  const reading = s.words / 200; // minutes at an unhurried pace, before the labs and the quiz
  const kind: TemplateName = meta.template && meta.template in TEMPLATES ? (meta.template as TemplateName) : "idea";
  const { parts, name } = TEMPLATES[kind];
  const at = parts.map((p) => where(body, p));
  const there = at.filter(Number.isFinite);
  const example = EXAMPLES.find((x) => body.includes(x));
  return [
    {
      id: "description",
      label: "Description fits search results",
      ok: (meta.description ?? "").length > 0 && (meta.description ?? "").length <= 160,
      hint: "Keep the description under 160 characters.",
    },
    ...parts.map((p, i) => ({
      id: p.id,
      label: p.label,
      ok: p.id === "sources" ? s.sources >= 2 && s.links >= 1 : Number.isFinite(at[i]),
      hint: p.ask,
    })),
    {
      id: "order",
      label: `Parts in the order of “${name}”`,
      ok: there.length > 0 && there.every((v, i) => !i || v > there[i - 1]),
      hint: `The order is: ${parts.map((p) => p.label.toLowerCase()).join(", ")}.`,
    },
    {
      id: "examples",
      label: "No example text left in",
      ok: !example,
      hint: `Replace “${example}” with your own words.`,
    },
    {
      id: "sections",
      label: "Split into sections",
      ok: s.sections >= 2 && s.sections <= 9,
      hint: "Use two to nine ## headings, each a plain claim.",
    },
    ...(kind === "play"
      ? []
      : [
          {
            id: "belief",
            label: "Corrects a common belief",
            ok: s.mistakes >= 1,
            hint: "Add a Common belief block for the myth this lesson fixes.",
          },
          {
            id: "cover",
            label: "Has its own cover",
            ok: !!meta.cover,
            hint: "Pick a drawing, a colour and two short lines for the cover.",
          },
        ]),
    {
      id: "time",
      label: "Stated time matches the text",
      ok: !!meta.minutes && reading <= meta.minutes * 1.25,
      hint: `About ${Math.max(1, Math.round(reading))} min of reading: set minutes to match.`,
    },
  ];
}
