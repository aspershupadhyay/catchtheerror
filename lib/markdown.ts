import { counted, type Counted } from "@/lib/dig/counts";

// A lesson as plain Markdown, for anything that reads instead of looking: AI assistants, search agents, somebody with
// curl. Every lesson has one at its own address plus .md (scripts/text.mjs writes them after the build), and
// /llms-full.txt is all of them in one file.
//
// The lesson's text is MDX, so its blocks have to be said in words: a moving picture becomes its steps, a chart its
// numbers, a question its answer. SAY holds how each block reads. A block that isn't there stops the build, so a new one
// can't go missing here without anybody noticing.

type Attrs = Record<string, unknown>;
type Say = (a: Attrs, inside: string) => string;

const s = (v: unknown) => (v === undefined || v === null || typeof v === "boolean" ? "" : String(v));
const block = (...parts: unknown[]) => parts.map((p) => s(p).trim()).filter(Boolean).join("\n\n");
const list = (items: readonly unknown[]) => items.map((x) => `- ${s(x)}`).join("\n");
const row = (cells: readonly unknown[]) => `| ${cells.map((c) => s(c).replace(/\|/g, "\\|")).join(" | ")} |`;
const table = (head: readonly unknown[], rows: readonly (readonly unknown[])[]) => [row(head), row(head.map(() => "---")), ...rows.map(row)].join("\n");
const quote = (text: string) => text.trim().split("\n").map((l) => `> ${l}`.trimEnd()).join("\n");
const tex = (t: unknown) => s(t).replace(/\\class\{k\d\}\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}/g, "$1");

const question: Say = (a) => {
  const options = a.options as string[] | undefined;
  const right = options ? options[a.answer as number] : `${s(a.answer)}${s(a.unit)}`;
  return block(`**Question:** ${s(a.question)}`, options && list(options), `**Answer:** ${right}. ${s(a.explain)}`.replace(/([.?!”])\. /, "$1 "));
};
const tool = (what: string): Say => () => `*(On the page there’s a tool here: ${what}.)*`;
const through: Say = (_, inside) => inside;

type Flow = { from: number; to: number; says: string; bad?: boolean };
type Series = { name: string; data: [number, number][] };

export const SAY: Record<string, Say> = {
  Story: (a, inside) => block(`**${s(a.when)}.**`, quote(inside), `Source: [${s(a.source)}](${s(a.href)})`),
  Guess: question,
  Quiz: question,
  Checkpoint: question,
  Flow: (a) => {
    const lanes = a.lanes as string[];
    const steps = (a.steps as Flow[]).map((x, i) => `${i + 1}. ${x.from === x.to ? lanes[x.from] : `${lanes[x.from]} → ${lanes[x.to]}`}: ${x.says}${x.bad ? " (this is the step that goes wrong)" : ""}`);
    return block(`**${s(a.label)}**`, steps.join("\n"), a.caption);
  },
  Runs: (a) => {
    const [each, steps] = [a.each as number, a.steps as number];
    return block(`100 ${s(a.what)} each try ${steps} steps, and each step works ${each}% of the time. On average ${Math.round(100 * (each / 100) ** steps)} of them finish.`, a.caption);
  },
  Pieces: (a) => block(`**${s(a.label)}**`, list((a.rows as { cut: string[]; note?: string }[]).map((r) => `${r.cut.map((c) => `\`${c}\``).join(" ")}${r.note ? ` (${r.note})` : ""}`)), a.caption),
  AtWork: (_, inside) => block("**At work**", inside),
  Key: (_, inside) => quote(`**The idea to keep:** ${inside.trim()}`),
  Mistake: (a, inside) => block(`**A common belief:** ${s(a.title)}`, inside),
  Fix: (a, inside) => block(`**${s(a.title) || "Do this instead"}**`, inside),
  Note: through,
  Pair: through,
  Compare: through,
  Side: (a, inside) => block(`**${s(a.title)}**`, inside),
  Stats: through,
  Stat: (a) => `- **${s(a.value)}** ${s(a.label)}${a.source ? ` (${s(a.source)})` : ""}`,
  Figure: (a, inside) => block(inside, a.caption),
  CodeTabs: through,
  Steps: (a, inside) => block(a.label && `**${s(a.label)}**`, inside),
  Step: (a, inside) => block(`**${s(a.title)}**`, inside),
  Bars: (a) =>
    block(
      a.label && `**${s(a.label)}**`,
      table(["", "Score", "Give or take"], (a.rows as { label: string; value: number; ci?: number }[]).map((r) => [r.label, `${r.value}${s(a.unit)}`, r.ci === undefined ? "" : `±${r.ci}`])),
      a.example && "(Example numbers.)",
      a.caption,
      a.source && `Source: ${s(a.source)}`,
    ),
  LineChart: (a) => {
    const series = (a.series as Series[] | undefined) ?? [{ name: s(a.y), data: a.data as [number, number][] }];
    return block(
      a.label && `**${s(a.label)}**`,
      table([s(a.x), ...series.map((x) => x.name)], series[0].data.map(([x], i) => [x, ...series.map((y) => y.data[i]?.[1])])),
      a.caption,
      a.source && `Source: ${s(a.source)}`,
    );
  },
  DataTable: (a) => block(table(a.cols as string[], [...(a.rows as string[][]), ...(a.total ? [a.total as string[]] : [])]), a.caption),
  Formula: (a) => block(`$$\n${tex(a.tex)}\n$$`, Array.isArray(a.keys) && list(a.keys), a.caption),
  M: (a) => `$${tex(a.tex)}$`,
  Slip: (a) => block(`The AI wrote: “${s(a.says).replace(/[{}]/g, "")}”`, a.note),
  Proof: through,
  Count: (a) => counted(a.of as Counted, !!a.round),
  Word: (a, inside) => `[${inside}](/glossary#${s(a.id)})`,
  Term: through,
  Def: (a, inside) => `${inside} (${s(a.d)})`,
  Sources: (_, inside) => block("## Sources", inside),
  TemperatureDial: tool("turn the temperature and watch the shares change"),
  CompoundingCalc: tool("set how often each step works and how many there are"),
  TokenCost: tool("what a job costs in tokens"),
  UrlAnatomy: tool("type an address and see its parts"),
  BlastRadius: tool("switch each defence on and off and see what an attacker can still do"),
  LeadCheck: tool("two scores and the number of questions tell you whether a lead is real"),
};

/** the value inside {…}: plain data, written as JavaScript, exactly as the build itself reads it */
const value = (src: string): unknown => new Function(`return (${src})`)();

type Open = { name: string; attrs: Attrs; end: number; selfClosing: boolean };
/** the tag that starts at `i`, with its attributes */
function open(t: string, i: number): Open {
  const name = /^<([A-Z]\w*)/.exec(t.slice(i, i + 40))![1];
  const attrs: Attrs = {};
  let p = i + 1 + name.length;
  for (;;) {
    while (/\s/.test(t[p])) p++;
    if (t.startsWith("/>", p)) return { name, attrs, end: p + 2, selfClosing: true };
    if (t[p] === ">") return { name, attrs, end: p + 1, selfClosing: false };
    const key = /^[\w-]+/.exec(t.slice(p, p + 60))?.[0];
    if (!key) throw new Error(`<${name}> is written in a way lib/markdown.ts can't read, near "${t.slice(p, p + 30)}"`);
    p += key.length;
    if (t[p] !== "=") attrs[key] = true;
    else if (t[p + 1] === '"') {
      const z = t.indexOf('"', p + 2);
      if (z < 0) throw new Error(`<${name}>: ${key} never ends`);
      attrs[key] = t.slice(p + 2, z);
      p = z + 1;
    } else {
      // {…}, however deep, skipping over anything in quotes
      const from = p + 2;
      let depth = 1;
      for (p = from; depth; p++) {
        const c = t[p];
        if (c === undefined) throw new Error(`<${name}>: ${key} never ends`);
        if (c === '"' || c === "'" || c === "`") {
          for (p++; p < t.length && t[p] !== c; p++) if (t[p] === "\\") p++;
        } else if (c === "{") depth++;
        else if (c === "}") depth--;
      }
      attrs[key] = value(t.slice(from, p - 1));
    }
  }
}

function say(t: string): string {
  let out = "";
  for (let i = 0; i < t.length; ) {
    // code is code: nothing in it is a block
    const fence = (i === 0 || t[i - 1] === "\n") && /^(```[\s\S]*?\n```|~~~[\s\S]*?\n~~~)/.exec(t.slice(i));
    if (fence) {
      out += fence[1].replace(/^(```\w*)[^\n]*/, "$1");
      i += fence[1].length;
      continue;
    }
    if (t[i] === "\\") {
      out += t.slice(i, i + 2);
      i += 2;
      continue;
    }
    if (t[i] === "`") {
      // as many backticks close it as opened it, before the paragraph ends. Otherwise they're only backticks
      const ticks = /^`+/.exec(t.slice(i))![0];
      const rest = t.slice(i + ticks.length).split(/\n[ \t]*\n/, 1)[0];
      const close = new RegExp(`(?<!\`)${ticks}(?!\`)`).exec(rest);
      const z = i + ticks.length + (close ? close.index + ticks.length : 0);
      out += t.slice(i, z);
      i = z;
      continue;
    }
    if (t[i] !== "<" || !/[A-Z]/.test(t[i + 1] ?? "")) {
      out += t[i++];
      continue;
    }
    const tag = open(t, i);
    const how = SAY[tag.name];
    if (!how) throw new Error(`<${tag.name}> has no plain-text version: add one to SAY in lib/markdown.ts`);
    let inside = "";
    i = tag.end;
    if (!tag.selfClosing) {
      // to its own closing tag, past any of the same name inside it
      const same = new RegExp(`<(/?)${tag.name}\\b`, "g");
      same.lastIndex = i;
      let depth = 1;
      let m: RegExpExecArray | null = null;
      while (depth && (m = same.exec(t))) depth += m[1] ? -1 : 1;
      if (!m) throw new Error(`<${tag.name}> is never closed`);
      inside = say(t.slice(i, m.index));
      i = t.indexOf(">", m.index) + 1;
    }
    out += how(tag.attrs, inside);
  }
  return out;
}

/** A lesson's MDX as Markdown. `absolute` turns an address on this site into a full one. */
export function plainLesson(body: string, absolute: (path: string) => string): string {
  return say(body)
    .replace(/\]\((\/[^)]*)\)/g, (_, path: string) => `](${absolute(path)})`)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
