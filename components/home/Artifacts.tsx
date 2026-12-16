import Cover from "@/components/Cover";

// The desk around the home page's headline: four different objects, one per kind of thing the library teaches.
// A neural net guessing the next token (AI), a request crossing the globe with its timing waterfall (the web),
// one lesson notebook (what a lesson looks like) and the logo's tiles in 3D, the last one clicking into place.
// They're drawings, not text to read: the caller hides them from screen readers. Motion is CSS, so the
// reduced-motion rule in globals.css stops all of it.

type Props = { className?: string };

const MONO = "var(--font-mono), ui-monospace, monospace";

// ------------------------------------------------------------------------------------------------ neural net (AI)
const LAYERS = [
  [24, 58, 92, 126],
  [12, 40, 69, 98, 126],
  [36, 69, 102],
];
const X = [22, 122, 222];
// the route the signal takes: input node, hidden node, output node
const ROUTES: [number, number, number][] = [
  [0, 1, 0],
  [1, 3, 0],
  [2, 2, 0],
];
const OUT = ["0.91", "0.06", "0.03"];

export function NeuralNet({ className = "" }: Props) {
  const edges: { x1: number; y1: number; x2: number; y2: number; hot: boolean }[] = [];
  for (let l = 0; l < 2; l++)
    LAYERS[l].forEach((y1, i) =>
      LAYERS[l + 1].forEach((y2, j) => {
        const hot = ROUTES.some(([a, b, c]) => (l === 0 ? a === i && b === j : b === i && c === j));
        edges.push({ x1: X[l], y1, x2: X[l + 1], y2, hot });
      }),
    );
  return (
    <div className={`w-[288px] rounded-xl bg-night p-4 text-chalk shadow-float ring-1 ring-white/10 ${className}`}>
      <p className="flex items-center justify-between font-mono text-2xs uppercase tracking-label text-chalk/50">
        <span>model · next token</span>
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 animate-pulse-dot rounded-full bg-red" /> live
        </span>
      </p>
      <svg viewBox="0 0 244 140" className="mt-3 block w-full overflow-visible" fill="none">
        {edges.map(({ hot, ...e }, k) => (
          <line key={k} {...e} stroke="currentColor" strokeOpacity={hot ? 0.45 : 0.1} strokeWidth={hot ? 1.2 : 0.8} />
        ))}
        {/* signals running along the route, layer by layer */}
        {edges
          .filter((e) => e.hot)
          .map(({ hot: _, ...e }, k) => (
            <line
              key={`s${k}`}
              {...e}
              pathLength={100}
              stroke="var(--color-red)"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeDasharray="16 84"
              className="animate-run"
              style={{ animationDelay: `${e.x1 > 100 ? -1.1 : -k * 0.35}s` }}
            />
          ))}
        {LAYERS.map((ys, l) =>
          ys.map((y, i) => {
            const on = ROUTES.some((r) => r[l] === i);
            const out = l === 2 && i === 0;
            return (
              <circle
                key={`${l}-${i}`}
                cx={X[l]}
                cy={y}
                r={out ? 7 : 5.5}
                fill={out ? "var(--color-red)" : on ? "#f4f3ef" : "#141416"}
                stroke={out ? "var(--color-red)" : "currentColor"}
                strokeOpacity={on || out ? 1 : 0.4}
                strokeWidth={1.2}
              />
            );
          }),
        )}
        {LAYERS[2].map((y, i) => (
          <text key={i} x={236} y={y + 3} fontFamily={MONO} fontSize="9" fill="currentColor" fillOpacity={i ? 0.35 : 0.9}>
            {OUT[i]}
          </text>
        ))}
      </svg>
      <p className="mt-3 flex items-center gap-1 font-mono text-code">
        <span className="rounded-[5px] bg-chalk/10 px-1.5 py-0.5">un</span>
        <span className="rounded-[5px] bg-chalk/10 px-1.5 py-0.5">believ</span>
        <span className="rounded-[5px] bg-red px-1.5 py-0.5 text-white">able</span>
        <span className="h-4 w-[2px] animate-blink bg-chalk/70" />
      </p>
    </div>
  );
}

// ------------------------------------------------------------------------------------------- request trace (web)
const WATERFALL = [
  { k: "DNS", from: 0, to: 14 },
  { k: "TCP", from: 14, to: 33 },
  { k: "TLS", from: 33, to: 58 },
  { k: "GET", from: 58, to: 100 },
];

export function RequestTrace({ className = "" }: Props) {
  // the request's arc, from you to the server, over a wireframe globe
  const arc = "M46 138 C 66 26, 176 18, 196 92";
  return (
    <div className={`w-[272px] rounded-xl bg-paper p-4 text-paper-ink shadow-float ring-1 ring-black/5 ${className}`}>
      <p className="flex items-center justify-between font-mono text-2xs uppercase tracking-label text-paper-ink/50">
        <span>get / · 200 ok</span>
        <span>312 ms</span>
      </p>
      <svg viewBox="0 0 240 168" className="mt-1 block w-full" fill="none">
        <g stroke="currentColor" strokeOpacity="0.15" strokeWidth="1">
          <circle cx="120" cy="100" r="62" />
          <ellipse cx="120" cy="100" rx="22" ry="62" />
          <ellipse cx="120" cy="100" rx="44" ry="62" />
          <ellipse cx="120" cy="100" rx="62" ry="20" />
          <path d="M58 100 H182 M67 70 H173 M67 130 H173" />
        </g>
        <path d={arc} stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="3 4" />
        <path d={arc} pathLength={100} stroke="var(--color-red)" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="12 88" className="animate-run" />
        <circle cx="46" cy="138" r="4.5" fill="currentColor" />
        <circle cx="196" cy="92" r="4.5" fill="var(--color-red)" />
        <circle cx="196" cy="92" r="9" stroke="var(--color-red)" strokeOpacity="0.35" />
        <text x="46" y="160" fontFamily={MONO} fontSize="9.5" textAnchor="middle" fill="currentColor" fillOpacity="0.65">
          you
        </text>
        <text x="196" y="116" fontFamily={MONO} fontSize="9.5" textAnchor="middle" fill="currentColor" fillOpacity="0.65">
          server
        </text>
      </svg>
      <div className="mt-2 grid gap-1.5 border-t border-black/10 pt-3 font-mono text-2xs">
        {WATERFALL.map((r) => (
          <p key={r.k} className="grid grid-cols-[30px_1fr] items-center gap-2">
            <span className="opacity-60">{r.k}</span>
            <span className="relative h-2">
              <span
                className={`absolute inset-y-0 rounded-full ${r.k === "GET" ? "bg-red" : "bg-paper-ink/70"}`}
                style={{ left: `${r.from}%`, width: `${r.to - r.from}%` }}
              />
            </span>
          </p>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------- one notebook
export function Notebook({ slug, className = "", tilt = -6 }: Props & { slug: string; tilt?: number }) {
  return (
    <div className={`w-[196px] ${className}`}>
      <Cover slug={slug} label={false} className="w-full drop-shadow-[0_22px_26px_rgb(48_36_22/0.28)]" style={{ rotate: `${tilt}deg` }} />
    </div>
  );
}

// ------------------------------------------------------------------------------------ the tiles, in 3D (the idea)
// An isometric 3 × 3 tray of tiles with one gap. The red tile floats above it, tilted, then drops in and clicks.
const iso = (c: number, r: number) => ({ x: 120 + (c - r) * 34, y: 62 + (c + r) * 19.5 });
const H = 12;
function Tile({ c, r, top, side, front }: { c: number; r: number; top: string; side: string; front: string }) {
  const { x, y } = iso(c, r);
  return (
    <g>
      <path d={`M${x - 32} ${y} L${x} ${y + 18.5} L${x} ${y + 18.5 + H} L${x - 32} ${y + H} Z`} fill={front} />
      <path d={`M${x} ${y + 18.5} L${x + 32} ${y} L${x + 32} ${y + H} L${x} ${y + 18.5 + H} Z`} fill={side} />
      <path d={`M${x} ${y - 18.5} L${x + 32} ${y} L${x} ${y + 18.5} L${x - 32} ${y} Z`} fill={top} />
    </g>
  );
}

export function TileTray({ className = "" }: Props) {
  const GAP = { c: 2, r: 2 }; // the front corner, so the red tile is drawn over nothing in front of it
  const tiles: { c: number; r: number }[] = [];
  // back to front, so nearer tiles overlap farther ones
  for (let s = 0; s <= 4; s++) for (let c = 0; c < 3; c++) {
    const r = s - c;
    if (r >= 0 && r < 3 && !(c === GAP.c && r === GAP.r)) tiles.push({ c, r });
  }
  const g = iso(GAP.c, GAP.r);
  return (
    <div className={`w-[236px] ${className}`}>
      <svg viewBox="0 0 240 200" className="block w-full overflow-visible" fill="none">
        <ellipse cx="120" cy="170" rx="100" ry="18" fill="rgb(48 36 22 / 0.13)" />
        <path
          d={`M${g.x} ${g.y - 18.5} L${g.x + 32} ${g.y} L${g.x} ${g.y + 18.5} L${g.x - 32} ${g.y} Z`}
          stroke="var(--color-red)"
          strokeOpacity="0.7"
          strokeDasharray="4 3"
        />
        {tiles.map((t) => (
          <Tile
            key={`${t.c}${t.r}`}
            {...t}
            top="var(--color-ink)"
            side="color-mix(in oklab, var(--color-ink) 62%, var(--color-desk))"
            front="color-mix(in oklab, var(--color-ink) 80%, var(--color-desk))"
          />
        ))}
        <g className="animate-drop" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          <Tile c={GAP.c} r={GAP.r} top="var(--color-red)" side="#a3241a" front="#c22e22" />
        </g>
      </svg>
    </div>
  );
}
