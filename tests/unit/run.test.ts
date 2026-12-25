import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import runs from "@/content/runs.json";
import { codeHash, jobOf, type Box } from "@/lib/run-box";
import pack from "@/package.json";

type Tested = Record<string, { of: string; boxes: Record<string, { first?: boolean; files?: string[]; libs?: string[] }> }>;
const lessons = runs.lessons as Tested;

describe("the code boxes a reader can run", () => {
  it("were tested with the Python the site hands out", () => {
    expect(runs.python).toBe(pack.devDependencies.pyodide);
  });
  it("are still in their lessons, word for word", () => {
    // a lesson that was changed is tested again by the build: node --no-warnings scripts/runs.mjs
    const gone: string[] = [];
    for (const [slug, l] of Object.entries(lessons)) {
      const names = new Set([...readFileSync(`content/lessons/${slug}.mdx`, "utf8").matchAll(/^```py(?:thon)?[^\n]*\n([\s\S]*?)^```/gm)].map((m) => codeHash(m[1].replace(/\n$/, ""))));
      for (const b of Object.keys(l.boxes)) if (!names.has(b)) gone.push(slug);
    }
    expect(gone).toEqual([]);
  });
  it("only ask for files that are there", () => {
    const files = new Set(readdirSync("public/lessons", { recursive: true }).map(String));
    for (const [slug, l] of Object.entries(lessons)) for (const b of Object.values(l.boxes)) for (const f of b.files ?? []) expect(files.has(f), `${slug}: ${f}`).toBe(true);
  });
});

describe("what goes along with a box", () => {
  const page: Box[] = [
    { src: "x = 1", file: "a.py", runs: true },
    { src: "write()", runs: true },
    { src: "x += 1", file: "b.py", after: "a.py", runs: false },
    { src: "read()", runs: true, first: true, files: ["runs.csv"] },
    { src: "print(x)", after: "b.py", runs: true },
    { src: "later", file: "c.py", runs: true },
  ];
  it("is nothing, if it stands on its own", () => {
    expect(jobOf(page, 0)).toEqual({ files: [{ name: "a.py", data: "x = 1\n" }], fetch: [], boxes: [{ src: "x = 1", name: "a.py", before: [] }] });
  });
  it("is every box above it that runs, if it needs what they leave behind", () => {
    const job = jobOf(page, 3);
    expect(job.boxes.map((b) => b.src)).toEqual(["x = 1", "write()", "read()"]);
    expect(job.fetch).toEqual(["runs.csv"]);
    expect(job.files.map((f) => f.name)).toEqual(["a.py", "b.py"]);
  });
  it("is the whole chain it carries on from, in order", () => {
    expect(jobOf(page, 4).boxes).toEqual([{ src: "print(x)", name: "program.py", before: [{ name: "a.py", src: "x = 1" }, { name: "b.py", src: "x += 1" }] }]);
  });
});
