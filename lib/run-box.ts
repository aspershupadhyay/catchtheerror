// The code boxes a reader can run. content/runs.json says which ones: scripts/runs.mjs has run each in the same Python the browser gets
// (public/python/box.mjs) and kept those that print what the lesson shows. Shared by that test, the page and the browser.

/** A code box as the page knows it. */
export type Box = {
  src: string;
  /** the name it's saved under, so that a later box can import it */
  file?: string | null;
  /** the box it carries on from */
  after?: string | null;
  /** it has a Run button */
  runs: boolean;
  /** it needs what the boxes above it leave behind, such as a file they wrote */
  first?: boolean;
  /** files from /lessons/ that it opens */
  files?: string[];
};
export type Job = { files: { name: string; data: string }[]; fetch: string[]; boxes: { src: string; name: string; before: { name: string; src: string }[] }[] };

const NAME = "program.py";

/** Everything it takes to run one box of a page: the files it can import, and the boxes that have to go first. */
export function jobOf(all: Box[], at: number): Job {
  const until = all.slice(0, at + 1);
  const named = new Map(until.filter((b) => b.file).map((b) => [b.file!, b]));
  const go = [...until.filter((b, i) => all[at].first && i < at && b.runs), all[at]];
  return {
    files: [...named].map(([name, b]) => ({ name, data: `${b.src}\n` })),
    fetch: [...new Set(go.flatMap((b) => b.files ?? []))],
    boxes: go.map((b) => {
      const before: { name: string; src: string }[] = [];
      for (let x = b.after; x && named.has(x) && !before.some((y) => y.name === x); x = named.get(x)!.after) before.unshift({ name: x, src: named.get(x)!.src });
      return { src: b.src, name: b.file || NAME, before };
    }),
  };
}

/** A short name for a piece of code, the same in the test and in the build: that's how a box finds itself in content/runs.json. */
export function codeHash(text: string) {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
