// Labs: the interactive tools from the lessons, each on a page of its own so it can be linked, bookmarked and used
// without reading anything first.
export type Lab = {
  slug: string;
  title: string;
  /** what you can find out with it, in one line */
  ask: string;
  description: string;
  /** how it works, in plain words */
  how: string[];
  /** the lesson that explains it */
  lesson: string;
  area: "AI" | "Web";
  tone: "sky" | "butter" | "rose" | "sage" | "lilac" | "clay";
};

export const LABS: readonly Lab[] = [
  {
    slug: "agent-reliability",
    title: "Agent reliability",
    ask: "How often does a long task finish without a single mistake?",
    description: "Set how reliable each step is and how many steps a task takes. See the chance that the whole run finishes cleanly.",
    how: [
      "If every step succeeds with probability p and the steps are independent, a run of n steps succeeds with probability p to the power n.",
      "Real agents can check and fix their own work, which breaks the independence and lifts the curve. This is the baseline they have to beat.",
    ],
    lesson: "compounding-errors",
    area: "AI",
    tone: "rose",
  },
  {
    slug: "token-cost",
    title: "Tokens to money",
    ask: "What will this prompt cost before I send it?",
    description: "Turn words into tokens and tokens into a price, for one request and for a thousand.",
    how: [
      "Uses the rough rule for English text that one token is about three quarters of a word.",
      "Input and output are priced separately, per million tokens. Enter the prices from your provider's current list.",
    ],
    lesson: "tokens",
    area: "AI",
    tone: "sky",
  },
  {
    slug: "lead-check",
    title: "Is the lead real?",
    ask: "Is one benchmark score really ahead of another, or is it noise?",
    description: "Enter two scores and the size of the test. See whether the gap is bigger than the wobble you'd expect from sampling.",
    how: [
      "A score on n questions has a standard error of about √(p(1 − p) / n). The tool applies that to both scores and compares the gap with 1.96 standard errors of the difference.",
      "On small tests, or at 0% and 100%, that formula says there's no noise at all, which is wrong. So the tool adds one right and one wrong answer to each score first (the Agresti–Caffo adjustment), which keeps the estimate honest.",
      "It treats the two scores as separate samples. When both models answer exactly the same questions, a paired test is more sensitive.",
    ],
    lesson: "read-a-benchmark",
    area: "AI",
    tone: "butter",
  },
  {
    slug: "url-anatomy",
    title: "URL anatomy",
    ask: "What is each part of this web address for?",
    description: "Paste any address and see it split into scheme, host, port, path, query and fragment.",
    how: [
      "Uses your browser's own URL parser, so the split is exactly what a browser would see.",
      "Nothing you type is sent anywhere. It all happens on this page.",
    ],
    lesson: "url-to-page",
    area: "Web",
    tone: "sage",
  },
  {
    slug: "blast-radius",
    title: "Blast radius",
    ask: "If an agent gets fooled, what can the attacker actually get done?",
    description: "An injection has already fooled the agent. Switch defences on and off and see which of the attacker's four steps still happen.",
    how: [
      "Each step the injected text asks for can be stopped by certain defences: reading a key by least privilege or a sandbox, sending it out by an allowlist or an approval gate, and so on.",
      "The first step switches the agent to auto-approve. If nothing locks the config, the approval gate stops nothing after that. That's why one layer is never enough.",
      "It's a model, not a real agent: real tools differ in what each defence covers. Nothing you click is sent anywhere.",
    ],
    lesson: "prompt-injection",
    area: "AI",
    tone: "clay",
  },
];

export const labBySlug = (slug: string) => LABS.find((l) => l.slug === slug);
