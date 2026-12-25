// The house rules for a lesson's text, the building blocks it can use, and the templates that say which blocks come in
// which order. Pure functions, no imports: the build
// (lib/studio.ts), the studio's editor in the browser and the MCP server in the Worker all check a lesson the same way.

/** The interactive tools a lesson can embed. Each is a React component in components/mdx/Calculators.tsx. */
export const LABS = ["CompoundingCalc", "TokenCost", "LeadCheck", "UrlAnatomy", "BlastRadius", "TemperatureDial"] as const;

/** Visual blocks from the lesson kit (components/mdx/kit): each counts as something to look at or touch. */
export const VISUALS = [
  "Drawing", "Glue",
  "Drawing",
  "Glue",
  "Flow", "Runs", "Pieces", "LineChart", "Bars", "DataTable", "Formula", "Steps", "Compare", "Stats", "CodeTabs",
  "Grid", "Combine", "Reshape", "Slope", "Descend", "Arrows", "Neuron", "Network", "Convolve", "Attend", "Sampler", "Space",
  "Blocks", "Schedule", "Timeline", "Learner", "Knob", "Bits", "Photos", "Wager",
] as const;

/** Everything a lesson's text can contain beyond plain Markdown, with a snippet to insert. */
export const BLOCKS = [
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
    name: "Drawing",
    tag: "Drawing",
    use: "One of the lesson's own drawings, by name. It says everything in the drawing, so it has no title and no caption. lit picks one part of it out and turns the rest grey. The page shows hero under the title by itself, so it only comes back with a part lit, or much further down.",
    snippet: '<Drawing name="hero" lit="pieces" />\n\n',
  },
  {
    name: "Glue the letters",
    tag: "Glue",
    use: "How a tokenizer's list is made: count which two pieces sit together most, glue them, count again.",
    snippet: '<Glue words={["low", "lower", "slow"]} />\n\n',
  },
  {
    name: "Section",
    tag: "##",
    use: "A numbered section heading. Two to five per lesson.",
    snippet: "## A plain claim about the idea\n\n",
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
      '<LineChart\n  data={[[0, 4], [5, 2.6], [10, 2.1]]}\n  x="step"\n  y="loss"\n  note={{ at: 5, text: "What happened here" }}\n  caption="What the line shows."\n/>\n\n',
  },
  {
    name: "Score bars",
    tag: "Bars",
    use: "Scores side by side. Give each row a ci (its ± error range) and the chart says in words whether the lead is real. best=\"low\" lights the shortest bar, for times, costs and losses.",
    snippet:
      '<Bars\n  rows={[\n    { label: "Model A", value: 71.2, ci: 2.1 },\n    { label: "Model B", value: 69.8, ci: 2.3 },\n  ]}\n  unit="%"\n  caption="What was measured."\n/>\n\n',
  },
  {
    name: "Formula",
    tag: "Formula",
    use: 'Maths, typeset. Wrap parts in \\class{k1}{…} or \\class{k2}{…} to colour them, and explain each in keys, in order. <M tex="…" /> puts maths inside a sentence.',
    snippet:
      '<Formula\n  tex="y = \\class{k1}{a} x + \\class{k2}{b}"\n  keys={["What the first coloured part means.", "What the second means."]}\n/>\n\n',
  },
  {
    name: "Numbers in a grid",
    tag: "Grid",
    use: 'A matrix, a table of shares, or a small picture made of pixels. Several stand in a row with signs between them. as: "numbers", "heat" (colour says how big) or "pixels". mark lights "row 1", "col 0" or "0,2", counted from 0.',
    snippet:
      '<Grid\n  label="What the grid holds"\n  grids={[\n    { name: "scores", top: ["a", "b"], side: ["x", "y"], rows: [[0.9, 0.1], [0.4, 0.6]], as: "heat", mark: ["row 0"] },\n  ]}\n  caption="What to notice."\n/>\n\n',
  },
  {
    name: "Make a grid from two",
    tag: "Combine",
    use: 'Two small grids and the one they make, cell by cell. Tap a cell to see its sum. op: "dot" is a matrix multiply; "times" and "plus" go cell by cell and repeat a single row or column to fit (broadcasting).',
    snippet:
      '<Combine\n  label="Rows times columns"\n  a={[[1, 2], [3, 4]]}\n  b={[[5, 6], [7, 8]]}\n  op="dot"\n  names={["a", "b", "a × b"]}\n  caption="What to notice."\n/>\n\n',
  },
  {
    name: "Same numbers, new shape",
    tag: "Reshape",
    use: "Squares that glide between shapes: reshape, transpose, indexing, stacking. Each view has its code and shape; cells says which original number sits in each place (reading order), pick lights some and fades the others. Up to three sides.",
    snippet:
      '<Reshape\n  label="Six numbers, three shapes"\n  values={[1, 2, 3, 4, 5, 6]}\n  views={[\n    { code: "x", shape: [6] },\n    { code: "x.reshape(2, 3)", shape: [2, 3], says: "Same order, new rows." },\n    { code: "x.reshape(2, 3).T", shape: [3, 2], cells: [0, 3, 1, 4, 2, 5], says: "Now they really move." },\n  ]}\n  caption="What to notice."\n/>\n\n',
  },
  {
    name: "Walk along a curve",
    tag: "Slope",
    use: 'A curve with a line that touches it, and its slope. f is a formula in x as text: "x^2 - 3x", "sigmoid(x)", "exp(-x)", "ln(x)", "max(0, x)". Add gap (such as 2) to show the slope as two points coming together, or show="height" to only read the curve off.',
    snippet: '<Slope label="How steep is it here?" f="x^2" from={-3} to={3} at={1.5} caption="What to notice." />\n\n',
  },
  {
    name: "Roll downhill",
    tag: "Descend",
    use: "Gradient descent on a curve, worked out live. The reader sets the size of a step (rates is its smallest and largest) and lets it go. momentum is optional, 0 to 0.95.",
    snippet: '<Descend label="Find the bottom" f="x^2 + 1" from={-4} to={4} start={-3.5} rate={0.1} rates={[0.01, 1.1]} steps={20} x="weight" y="loss" caption="What to notice." />\n\n',
  },
  {
    name: "Arrows you can drag",
    tag: "Arrows",
    use: 'One or two arrows on squared paper. show: "dot" (how alike they are), "length" (L1 and L2) or "sum".',
    snippet: '<Arrows label="How alike are they?" a={[3, 1]} b={[1, 3]} names={["a", "b"]} show="dot" caption="What to notice." />\n\n',
  },
  {
    name: "One neuron",
    tag: "Neuron",
    use: 'Inputs times weights, added up and bent, with a slider for each weight. bend: "none", "relu", "sigmoid" or "tanh". says is what a low and a high answer mean.',
    snippet:
      '<Neuron\n  label="Should you take an umbrella?"\n  inputs={[{ name: "clouds", value: 0.8, weight: 2 }, { name: "sun", value: 0.3, weight: -1.5 }]}\n  bias={-0.5}\n  bend="sigmoid"\n  says={["Leave it at home.", "Take it."]}\n  caption="What to notice."\n/>\n\n',
  },
  {
    name: "Layers of neurons",
    tag: "Network",
    use: "A network with a signal running through it. back sends the blame back the other way in red. off switches some circles off; says writes in them.",
    snippet: '<Network label="From pixels to an answer" layers={[{ name: "pixels", n: 784 }, { name: "hidden", n: 5 }, { name: "digits", n: 10 }]} back caption="What to notice." />\n\n',
  },
  {
    name: "Slide a window",
    tag: "Convolve",
    use: "A convolution, live: a small grid of weights slid over a picture. image is rows of digits, 0 (paper) to 9 (ink), up to about 16 by 16.",
    snippet:
      '<Convolve\n  label="Looking for edges"\n  image={["00000000", "00999900", "00900900", "00900900", "00999900", "00000000"]}\n  kernels={[\n    { name: "upright edges", grid: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]] },\n    { name: "level edges", grid: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]] },\n  ]}\n  caption="What to notice."\n/>\n\n',
  },
  {
    name: "Who looks at whom",
    tag: "Attend",
    use: "Attention between words: tap one to see what it looks at. Each row of rows is one word's shares and adds up to 1. Use a real model's numbers and name it in the caption, or say the numbers are made up.",
    snippet:
      '<Attend\n  label="Tap a word"\n  words={["the", "cat", "sat"]}\n  heads={[{ name: "head 1", rows: [[1, 0, 0], [0.6, 0.4, 0], [0.1, 0.7, 0.2]] }]}\n  start={2}\n  caption="Made-up numbers, to show the idea."\n/>\n\n',
  },
  {
    name: "Pick the next word",
    tag: "Sampler",
    use: "A prompt, the scores for what could come next, and the three settings that change the odds: temperature, top-k and top-p.",
    snippet: '<Sampler label="Roll the dice" prompt="The cat sat on the" words={["mat", "floor", "sofa", "moon"]} scores={[3.2, 2.1, 1.6, -0.5]} caption="What to notice." />\n\n',
  },
  {
    name: "What a wrong guess costs",
    tag: "Wager",
    use: "The reader sets how likely each option is, and sees the extra surprise they pay for not matching the truth: cross-entropy, entropy and KL divergence in one. truth is how often each really happens. unit is bits or nats.",
    snippet: '<Wager label="Guess the shares" options={["S", "R", "anything else"]} truth={[44, 38, 18]} caption="What to notice." />\n\n',
  },
  {
    name: "Near means alike",
    tag: "Space",
    use: "A map of things where close means similar: embeddings, clusters. Tap one to see its nearest. Up to about 24, with up to five groups. Say where the positions come from.",
    snippet:
      '<Space\n  label="Six words on a map"\n  points={[\n    { name: "cat", at: [1, 1], group: 0 },\n    { name: "dog", at: [1.4, 1.3], group: 0 },\n    { name: "car", at: [4, 3.5], group: 1 },\n    { name: "bus", at: [4.4, 3], group: 1 },\n  ]}\n  groups={["animals", "vehicles"]}\n  near={1}\n  caption="What to notice."\n/>\n\n',
  },
  {
    name: "How it's built",
    tag: "Blocks",
    use: "The parts of a thing from top to bottom, each with a note to tap. A list inside parts stands side by side. skips go round some parts, loop goes back up; from and to count the rows from 0. key marks the part this lesson is about.",
    snippet:
      '<Blocks\n  label="Inside one layer"\n  parts={[\n    { name: "Numbers in", note: "What arrives." },\n    { name: "Attention", note: "What this part does.", key: true },\n    [{ name: "Left", note: "One way." }, { name: "Right", note: "The other." }],\n    { name: "Numbers out", note: "What leaves." },\n  ]}\n  skips={[{ from: 0, to: 2 }]}\n  loop={{ from: 1, to: 3, says: "12 times" }}\n  caption="What to notice."\n/>\n\n',
  },
  {
    name: "What runs when",
    tag: "Schedule",
    use: 'Who is busy when, as bars on a shared clock: waiting for data, several requests at once, one version replacing another. is: "work", "wait", "key" or "bad". Say if the times are measured or only to show the idea.',
    snippet:
      '<Schedule\n  label="One after the other, or both at once"\n  unit="s"\n  rows={[\n    { name: "Reading", spans: [{ from: 0, to: 3, says: "batch 1" }, { from: 6, to: 9, says: "batch 2" }] },\n    { name: "Training", spans: [{ from: 0, to: 3, is: "wait", says: "waits" }, { from: 3, to: 6, says: "batch 1", is: "key" }] },\n  ]}\n  caption="What to notice."\n/>\n\n',
  },
  {
    name: "What happened, in order",
    tag: "Timeline",
    use: "Real events with their times: an outage, how an idea developed. bad marks the moment it went wrong. Only dates you're sure of.",
    snippet: '<Timeline\n  label="How it went"\n  rows={[\n    { when: "14:27", what: "The change goes out." },\n    { when: "14:31", what: "The first alarm.", bad: true },\n  ]}\n  caption="What to notice."\n/>\n\n',
  },
  {
    name: "Learning from rewards",
    tag: "Learner",
    use: "A small robot learning its way to a flag by Q-learning, live. The map is rows of S (start), . (ground), # (wall), x (a pit) and o (the flag).",
    snippet: '<Learner label="Teach it with rewards" map={["...o", ".#.x", "S..."]} explore={20} caption="What to notice." />\n\n',
  },
  {
    name: "Turn one thing",
    tag: "Knob",
    use: "A line that changes as the reader turns one setting. Each stop holds the line worked out for that setting: run it, don't sketch it. base is a line that stays put, such as the raw numbers; dots is a cloud of points.",
    snippet:
      '<Knob\n  label="More smoothing, more lag"\n  knob="Smoothing"\n  stops={[\n    { at: "0", data: [[0, 1], [1, 3], [2, 2]], says: "What this setting does." },\n    { at: "0.9", data: [[0, 1], [1, 1.2], [2, 1.3]], says: "And this one." },\n  ]}\n  x="step"\n  y="loss"\n  caption="What to notice."\n/>\n\n',
  },
  {
    name: "A number in bits",
    tag: "Bits",
    use: 'Type a number and see what is left of it in fewer bits. formats: "fp32", "bf16", "fp16", "int8", "int4". range is the biggest number the integers have to hold.',
    snippet: '<Bits label="What’s left of a number" value={0.1} formats={["fp32", "bf16", "fp16"]} caption="What to notice." />\n\n',
  },
  {
    name: "Pictures",
    tag: "Photos",
    use: "What a program was given and what it made, side by side. The files go in public/lessons/. Each needs alt text and its size. pixels keeps tiny ones sharp.",
    snippet: '<Photos label="Before and after" items={[{ src: "/lessons/placeholder.webp", alt: "What the picture shows", w: 224, h: 224, note: "What it is" }]} caption="What to notice." />\n\n',
  },
  {
    name: "Step-through",
    tag: "Steps",
    use: "A process one step at a time, with Back and Next.",
    snippet:
      '<Steps label="What this walks through">\n<Step title="First">\nWhat happens first.\n</Step>\n<Step title="Then">\nWhat happens next.\n</Step>\n</Steps>\n\n',
  },
  {
    name: "Your turn",
    tag: "Try",
    use: "A problem to work out, with the lesson's own example, and its worked answer behind one press. Three at the end of a lesson, easiest first. A bold number in the answer can be typed in and checked.",
    snippet: "<Try>\nThe problem, in the lesson's own example.\n\n<Answer>\nThe answer, worked step by step.\n</Answer>\n</Try>\n\n",
  },
  {
    name: "Compare",
    tag: "Compare",
    use: "Two options side by side, on the same points, so the difference is the only thing that changes.",
    snippet:
      '<Compare>\n<Side title="The first way">\nHow it works and what it costs.\n</Side>\n<Side title="The second way">\nThe same points, for this one.\n</Side>\n</Compare>\n\n',
  },
  {
    name: "Big numbers",
    tag: "Stats",
    use: "Only when the number is the point. Each says where it comes from.",
    snippet:
      '<Stats>\n<Stat value="64%" label="What the number is" />\n<Stat value="1.6%" label="What this one is" />\n</Stats>\n\n',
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
] as const;

/** Boxes lessons used to have. They stood between the reader and the subject, so the page no longer draws them. */
export const RETIRED = ["Story", "Guess", "Key", "Mistake", "Fix", "Note", "Pair", "AtWork", "Quiz", "Checkpoint", "Sources", "Slip", "Proof", "Count", "Word"] as const;

/**
 * The kinds of lesson. The kind says what a lesson can't do without; how it's taught is the subject's business
 * (docs/writing-lessons.md). `any` lists the blocks that count as that part.
 */
export type Part = { id: string; label: string; ask: string; any: readonly string[]; snippet: readonly string[] };
const SEEN = [...VISUALS, ...LABS, "Figure"];
const PART = {
  see: { id: "see", label: "Something to look at or move", ask: "Add a drawing, a chart or a tool that shows the idea.", any: SEEN, snippet: ["##", "LineChart"] },
  code: { id: "code", label: "Code that runs, and what it prints", ask: "Show code the reader can run, with its output.", any: ["```"], snippet: ["##", "```"] },
} satisfies Record<string, Part>;
export const TEMPLATES = {
  idea: { name: "Explain an idea", use: "How something works: softmax, DNS, tokens.", parts: [PART.see] },
  build: { name: "Make something", use: "The reader writes or runs code and ends up with a thing that works.", parts: [PART.code] },
  case: { name: "What goes wrong", use: "A failure people meet at work, how to spot it and how to stop it.", parts: [PART.see] },
} as const satisfies Record<string, { name: string; use: string; parts: readonly Part[] }>;
export type TemplateName = keyof typeof TEMPLATES;

/** where a block first appears in a lesson's text, or -1 */
const first = (body: string, tag: string) => (tag === "```" ? body.search(/^```(?!output|text|diff)/m) : body.search(new RegExp(`<${tag}\\b`)));
const has = (body: string, part: Part) => part.any.some((t) => first(body, t) >= 0);

/** how a lesson is told (docs/writing-lessons.md): the simplest thing first, let it break, and what's left is the real thing */
const OPENING = [
  "Say what the thing is and what it does, in two or three plain sentences.",
  "Then what knowing it explains: two or three things everybody has met and nobody told them why.",
  "## The simplest thing that could work",
  "Show it with one example from ordinary life, and let it break. If people get this wrong, say so here, where it happens.",
];
/** after the first idea, and before the second: something to do with it */
const MIDDLE = ["## What comes next", "Fix what broke. If that breaks as well, all the better: the real thing is what's left."];
const ENDING = [
  "## A last part of its own",
  "End the way this topic asks for: something they build, a surprise, a program to repair, or a few problems. Look at how the lessons on both sides end, and don't do the same. The last sentence hands them to the next one.",
];

/** A new lesson of this kind, with what it can't do without in place and nothing written yet. */
export function starter(kind: TemplateName) {
  const block = (tag: string) => BLOCKS.find((b) => b.tag === tag)!.snippet;
  return `${OPENING.join("\n\n")}\n\n${block("Try")}${MIDDLE.join("\n\n")}\n\n${TEMPLATES[kind].parts.flatMap((p) => p.snippet.map(block)).join("")}${ENDING.join("\n\n")}\n`;
}

// The example sentences the blocks come with, so one that nobody replaced can be found again
const EXAMPLES = [
  ...[...OPENING, ...MIDDLE, ...ENDING].filter((x) => !x.startsWith("## ")),
  ...BLOCKS.flatMap((b) => b.snippet.split(/["\n]|<[^>]*>/)).map((x) => x.trim()).filter((x) => x.length > 18 && /^[A-Z][a-z]* .* /.test(x)),
];

export type Rule = { id: string; label: string; ok: boolean; hint: string };

/** The headings of a lesson's sections, in order, as plain words: its outline. */
export const outlineOf = (body: string) =>
  [...body.replace(/```[\s\S]*?```/g, "").matchAll(/^## (.+)$/gm)].map((m) => m[1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "").trim());

export function lessonStats(body: string) {
  const text = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_`>[\]()]/g, " ");
  const words = text.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;
  return {
    words,
    sections: (body.match(/^## /gm) ?? []).length,
    labs: (body.match(new RegExp(`<(${LABS.join("|")})\\b`, "g")) ?? []).length,
    visuals: (body.match(new RegExp(`<(${VISUALS.join("|")})\\b`, "g")) ?? []).length,
  };
}

/** The first bracket in the text that the page can't be built with: { and < start something there, unless they're in code. */
export function strayBracket(body: string) {
  const text = body
    .replace(/^```[\s\S]*?^```/gm, "")
    .replace(/(`+)(?!`)[\s\S]*?[^`]\1(?!`)/g, "")
    .replace(/\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/=\s*"[^"]*"/g, "")
    .replace(/<[A-Z]\w*(?:\s+\w+(?:=\{[\s\S]*?\})?)*\s*\/?>/g, "");
  const at = text.search(/(?<!\\)\{|<(?=[=\d])/);
  return at < 0 ? null : text.slice(Math.max(0, at - 20), at + 20).replace(/\s+/g, " ").trim();
}

/** Lessons from this day on don't all have one shape. The ones before it are as they are. */
export const OWN_SHAPE = "2026-12-26";
const STOCK = ["Where it goes wrong", "Your turn"];

type Meta = { description?: string; minutes?: number; template?: string; published?: string };
/** the first paragraph: what somebody reads before they decide to stay */
const opening = (body: string) => body.trim().split(/\n\s*\n/)[0] ?? "";

/** A lesson's text and settings against the house rules (docs/writing-lessons.md). Every rule says how to pass it. */
export function houseRules(meta: Meta, body: string): Rule[] {
  const s = lessonStats(body);
  const reading = s.words / 200; // minutes at an unhurried pace
  const kind: TemplateName = meta.template && meta.template in TEMPLATES ? (meta.template as TemplateName) : "idea";
  const example = EXAMPLES.find((x) => body.includes(x));
  const top = opening(body);
  const topWords = top.split(/\s+/).length;
  const stray = strayBracket(body);
  const doing = body.search(new RegExp(`<(Try|${LABS.join("|")})\\b|^\`\`\`python`, "m"));
  const last = outlineOf(body).slice(-2);
  const old = RETIRED.filter((t) => new RegExp(`<${t}\\b`).test(body));
  return [
    {
      id: "description",
      label: "Description fits search results",
      ok: (meta.description ?? "").length > 0 && (meta.description ?? "").length <= 160,
      hint: "Keep the description under 160 characters.",
    },
    {
      id: "opening",
      label: "Opens on the topic",
      ok: /^[A-Z“*`[]/.test(top) && topWords >= 8 && topWords <= 90,
      hint: "Start with a plain paragraph, 8 to 90 words, that says what the thing is. No box, heading or picture first.",
    },
    ...TEMPLATES[kind].parts.map((p) => ({ id: p.id, label: p.label, ok: has(body, p), hint: p.ask })),
    {
      id: "brackets",
      label: "No loose { or < in the text",
      ok: !stray,
      hint: `Put it in backticks, or the page can't be built: “${stray}”.`,
    },
    {
      id: "retired",
      label: "No boxes round the text",
      ok: !old.length,
      hint: `Say it in the text instead: ${old.map((t) => `<${t}>`).join(", ")}.`,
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
      ok: s.sections >= 2 && s.sections <= 12,
      hint: "Use two to twelve ## headings, a few plain words each: Work it out by hand, In code.",
    },
    {
      id: "time",
      label: "Stated time matches the text",
      ok: !!meta.minutes && reading <= meta.minutes * 1.25,
      hint: `About ${Math.max(1, Math.round(reading))} min of reading: set minutes to match.`,
    },
    ...(meta.published && meta.published < OWN_SHAPE
      ? []
      : [
          {
            id: "early",
            label: "Something to do before halfway",
            ok: doing >= 0 && doing < body.length / 2,
            hint: "Right after the first idea, let them use it: a <Try>, a tool, or a program they can run.",
          },
          {
            id: "ending",
            label: "An ending of its own",
            ok: last.join() !== STOCK.join(),
            hint: `Not every lesson ends on “${STOCK[0]}” and “${STOCK[1]}”. Put a mistake where it happens, and end the way this topic asks for.`,
          },
        ]),
  ];
}
