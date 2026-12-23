// The three textures CSS needs from the pen (lib/draw.ts): hatching to fill a shape of any size, and a line and an
// arrowhead to stretch between two things. Run `node --no-warnings scripts/draw-textures.mjs` after changing the pen.
import { registerHooks } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";

const root = join(import.meta.dirname, "..");
registerHooks({ resolve: (n, c, next) => next(n.startsWith("@/") ? pathToFileURL(join(root, `${n.slice(2)}.ts`)).href : n, c) });
const { line, head } = await import("../lib/draw.ts");
const save = (name, size, attrs, d, w) => writeFileSync(join(root, "public/draw", name), `<svg xmlns="http://www.w3.org/2000/svg" ${size} ${attrs}><path d="${d}" fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round"/></svg>\n`);

// hatching that joins up with itself on every side: each stroke only strays between the tile's edges
const [S, N] = [96, 14];
let d = "";
for (let i = 0; i < N * 2; i++) {
  const x = (i - N) * (S / N) + (S / N) * 0.5;
  const at = (t) => [x + S * t, S - S * t];
  // the same stray for the two halves of a stroke that leaves one side and comes back in on the other
  const k = i % N;
  const off = [0.31, -0.62, 0.12, 0.7, -0.35, 0.5, -0.8, 0.22, -0.1, 0.64, -0.5, 0.38, -0.27, 0.05][k];
  const mid = at(0.5);
  d += `M${at(0).map((v) => v.toFixed(1)).join(" ")}Q${(mid[0] + off * 1.6).toFixed(1)} ${(mid[1] + off * 1.6).toFixed(1)} ${at(1).map((v) => v.toFixed(1)).join(" ")}`;
}
save("hatch.svg", `width="${S}" height="${S}"`, `viewBox="0 0 ${S} ${S}"`, d, 1.5);
save("line.svg", `width="240" height="8"`, `viewBox="0 0 240 8" preserveAspectRatio="none"`, line([2, 4], [238, 4], { seed: 4 }), 1.8);
save("line-down.svg", `width="8" height="240"`, `viewBox="0 0 8 240" preserveAspectRatio="none"`, line([4, 2], [4, 238], { seed: 9 }), 1.8);
save("head.svg", `width="14" height="16"`, `viewBox="0 0 14 16"`, head([-40, 8], [12, 8], { seed: 3, size: 11 }), 1.9);
