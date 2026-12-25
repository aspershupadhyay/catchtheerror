// The Python behind the Run buttons (components/mdx/kit/runner.ts). It's in a thread of its own, so the page never stands still, and
// ending the thread ends any program, even one that would go on for ever. Everything comes from this site, and nothing a reader types
// leaves their browser.
import { prepare, run } from "./box.mjs";

const say = (m) => postMessage(m);
const LINES = 2000; // a loop that never ends could otherwise fill the page
let lines = 0;
let silent = false;
const print = (kind) => (text) => {
  if (silent || ++lines > LINES) return;
  say({ kind, text: lines === LINES ? "…" : text });
};

let python;
async function start(folder) {
  const base = new URL(folder, location.href).href;
  const { loadPyodide } = await import(`${base}pyodide.mjs`);
  const py = await loadPyodide({ indexURL: base, packageBaseUrl: base });
  py.setStdout({ batched: print("out") });
  py.setStderr({ batched: print("err") });
  prepare(py);
  return py;
}

addEventListener("message", async ({ data: { id, base, job } }) => {
  try {
    say({ kind: "getting" });
    const [py, ...files] = await Promise.all([
      (python ??= start(base)),
      ...job.fetch.map(async (name) => {
        const r = await fetch(`/lessons/${name}`);
        if (!r.ok) throw new Error(`${name} isn't there (${r.status})`);
        return { name: name.replace(/^(shop-helper|bakery)\//, ""), data: new Uint8Array(await r.arrayBuffer()) };
      }),
    ]);
    lines = 0;
    const t = performance.now();
    const error = await run(py, { files: [...files, ...job.files], boxes: job.boxes }, { quiet: (on) => ((silent = on), on || say({ kind: "running" })) });
    say({ kind: "done", id, error, ms: performance.now() - t });
  } catch (e) {
    python = undefined; // the next press tries again from the start
    say({ kind: "broken", id, error: String(e?.message ?? e) });
  }
});
