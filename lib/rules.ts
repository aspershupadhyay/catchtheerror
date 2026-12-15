// The house rules, in one place: the home page shows them as a config file, /about explains each one.
export const RULES = [
  {
    id: "steelman-first",
    level: "error",
    short: "show the claim at its best before we touch it",
    long: "We pitch every claim the way its makers would, fairly and at full strength. If it's impressive, we say so. A catch only means something next to the best version of the claim.",
  },
  {
    id: "find-the-catch",
    level: "error",
    short: "the fine print, the baseline, the price, the limits",
    long: "The catch is usually hiding in plain sight: a footnote, the baseline a speed-up was measured against, the plan you need, the region it's not available in, the version number.",
  },
  {
    id: "receipts-on-screen",
    level: "error",
    short: "every number has a source you can open",
    long: "Every figure in a video is sourced on screen and listed on its page here. Papers, system cards, changelogs, filings, official posts. If we can't source it, it doesn't go in.",
  },
  {
    id: "who-ran-the-test",
    level: "error",
    short: "say when the numbers are the maker's own",
    long: "When the only test of a product was run by the people selling it, or by a company that sells the fix, we say so. That's not an accusation. It's the status of the claim.",
  },
  {
    id: "no-fake-urgency",
    level: "error",
    short: "no doom, no dunking, no “you're falling behind”",
    long: "No apocalypse thumbnails, no mocking the people who build things, no anxiety bait. Tech moves fast enough without us pretending you'll be left behind by Friday.",
  },
  {
    id: "you-decide",
    level: "warn",
    short: "end on a question, not a verdict",
    long: "We give you the claim, the catch and the receipts, then ask what you think. Most good tech is good for some people and wrong for others; you know which you are.",
  },
  {
    id: "corrections-pinned",
    level: "error",
    short: "if we're wrong, we say so where you'll see it",
    long: "Mistakes get a pinned comment on the video and a note on its page here, saying what was wrong and what's right. We don't quietly delete.",
  },
] as const;
