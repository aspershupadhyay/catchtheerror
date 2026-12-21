import home from "@/content/home.json";
import { C, og, OgWordmark, OG_SIZE } from "@/lib/og";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Get it wrong first. A dotted chart with a red line falling through it.";

// The home page as a card: the chart you draw on, with the red pen's line already through it and a guess that was
// far too hopeful. Same numbers as the page (content/home.json).
const { width: W, height: H } = OG_SIZE;
const TOP = 268;
const D = 15;
const steps = home.trip.length;
const real = (x: number) => home.draw.p ** (x * steps);
const hopeful = (x: number) => 1 - 0.2 * x ** 1.7;
const y = (v: number) => TOP + (1 - v) * (H - TOP);
const line = (at: (x: number) => number) =>
  Array.from({ length: 61 }, (_, i) => `${i ? "L" : "M"}${((i / 60) * W).toFixed(1)} ${y(at(i / 60)).toFixed(1)}`).join("");

export default async function Image() {
  const ink: string[] = [];
  const red: string[] = [];
  for (let cx = D / 2; cx < W; cx += D)
    for (let cy = H - D / 2; cy > TOP; cy -= D) {
      const v = 1 - (cy - TOP) / (H - TOP);
      const x = cx / W;
      if (v > hopeful(x)) continue;
      const r = v <= real(x) ? D * (0.42 - 0.2 * Math.min(1, v / real(x))) : 1.9;
      (v <= real(x) ? ink : red).push(`M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`);
    }
  return og(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: C.paper, color: C.ink, fontFamily: "Serif" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={ink.join("")} fill={C.ink} />
        <path d={red.join("")} fill={C.red} opacity={0.7} />
        <path d={line(hopeful)} fill="none" stroke={C.ink} strokeWidth={6} />
        <path d={line(real)} fill="none" stroke={C.red} strokeWidth={8} />
      </svg>
      <div style={{ display: "flex", position: "absolute", left: 64, right: 64, top: 52, justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ display: "flex", fontSize: 104, lineHeight: 1, letterSpacing: -3 }}>{home.draw.title}</div>
        <OgWordmark height={72} color={C.ink} />
      </div>
    </div>,
  );
}
