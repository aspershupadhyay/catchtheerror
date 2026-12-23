import type { Drawings, Item } from "./spec";

/** a lesson's drawings as a file: one instruction on a line, so a change to one reads as a change to one */
export function drawingsFile(all: Drawings) {
  const list = (items: readonly Item[]) => `[\n${items.map((i) => `      ${JSON.stringify(i)}`).join(",\n")}\n    ]`;
  const one = ([name, d]: [string, Drawings[string]]) =>
    `  ${JSON.stringify(name)}: {\n    "alt": ${JSON.stringify(d.alt)},\n${d.say ? `    "say": ${JSON.stringify(d.say)},\n` : ""}    "wide": ${list(d.wide)}${d.narrow ? `,\n    "narrow": ${list(d.narrow)}` : ""}\n  }`;
  return `{\n${Object.entries(all).map(one).join(",\n")}\n}\n`;
}
