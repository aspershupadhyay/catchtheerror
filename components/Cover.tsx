// Lesson covers: each lesson is a notebook with its own art, so a shelf of them reads like a set you'd want to own.
// Drawn in SVG (sharp at any size, no image requests), on a notebook body with a stitched spine and an index tab.

type Art = { bg: string; ink: string; tab: string; title: string; kicker: string };

const ARTS: Record<string, Art> = {
  tokens: { bg: "var(--color-sky)", ink: "#1d3a8f", tab: "#9fb6d4", title: "Tokens", kicker: "how models read" },
  "read-a-benchmark": { bg: "var(--color-butter)", ink: "#2d2a22", tab: "#dcc479", title: "Benchmarks", kicker: "read the chart" },
  "compounding-errors": { bg: "var(--color-rose)", ink: "#7d241b", tab: "#d9a99e", title: "Step 14", kicker: "compounding errors" },
  "prompt-injection": { bg: "var(--color-sage)", ink: "#22301d", tab: "#a9b597", title: "Injection", kicker: "who gives the orders" },
};

const FALLBACK: Art = { bg: "var(--color-lilac)", ink: "#3a2c55", tab: "#b9a9d0", title: "Lesson", kicker: "catch the error" };

function Body({ slug, a }: { slug: string; a: Art }) {
  switch (slug) {
    case "tokens": {
      // a sentence, cut where a tokenizer cuts it
      const rows = [
        ["un", "believ", "able"],
        ["token", "iz", "ation"],
        [" the", " model", " reads"],
        ["Straw", "berry", "?"],
      ];
      return (
        <g fontFamily="var(--font-mono), monospace" fontSize="13">
          {rows.map((r, y) => {
            let x = 34;
            return r.map((t, k) => {
              const w = t.length * 8 + 12;
              const el = (
                <g key={`${y}-${k}`}>
                  <rect x={x} y={92 + y * 34} width={w} height={24} rx={5} fill={k % 2 ? "#ffffff" : a.ink} fillOpacity={k % 2 ? 0.75 : 0.9} />
                  <text x={x + 6} y={108.5 + y * 34} fill={k % 2 ? a.ink : "#fff"}>
                    {t.replace(/ /g, "·")}
                  </text>
                </g>
              );
              x += w + 4;
              return el;
            });
          })}
        </g>
      );
    }
    case "read-a-benchmark": {
      const bars = [58, 64, 61, 70, 96];
      return (
        <g>
          <line x1="34" y1="226" x2="212" y2="226" stroke={a.ink} strokeWidth="1.5" />
          {bars.map((h, k) => (
            <rect key={k} x={42 + k * 34} y={226 - h * 1.3} width="22" height={h * 1.3} rx="2" fill={a.ink} fillOpacity={k === 4 ? 1 : 0.28} />
          ))}
          {/* the axis that doesn't start at zero */}
          <path d="M34 226v-4l5-3-10-6 10-6-5-3v-4" fill="none" stroke="#e5372a" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="187" cy="92" rx="26" ry="16" fill="none" stroke="#e5372a" strokeWidth="2.4" transform="rotate(-8 187 92)" />
          <text x="166" y="76" fontFamily="var(--font-serif), serif" fontStyle="italic" fontSize="20" fill="#e5372a">
            ×?
          </text>
        </g>
      );
    }
    case "compounding-errors": {
      const n = 20;
      return (
        <g>
          {Array.from({ length: n }, (_, k) => {
            const h = Math.pow(0.95, k + 1) * 120;
            return <rect key={k} x={34 + k * 9} y={226 - h} width="6" height={h} rx="1.5" fill={a.ink} fillOpacity={0.35 + 0.65 * (1 - k / n)} />;
          })}
          <text x="34" y="96" fontFamily="var(--font-serif), serif" fontStyle="italic" fontSize="34" fill={a.ink}>
            0.95
            <tspan fontSize="18" dy="-14">
              n
            </tspan>
          </text>
          <text x="150" y="214" fontFamily="var(--font-mono), monospace" fontSize="11" fill="#e5372a">
            ← step 14
          </text>
        </g>
      );
    }
    case "prompt-injection": {
      const lines = [150, 172, 120, 160, 140, 168];
      return (
        <g>
          <rect x="34" y="80" width="178" height="150" rx="6" fill="#fff" fillOpacity="0.72" />
          {lines.map((w, k) => (
            <rect key={k} x="48" y={98 + k * 20} width={w} height="6" rx="3" fill={a.ink} fillOpacity={0.22} />
          ))}
          <rect x="44" y="154" width="160" height="18" rx="3" fill="#e5372a" fillOpacity="0.14" />
          <text x="50" y="167" fontFamily="var(--font-mono), monospace" fontSize="10.5" fill="#e5372a">
            ignore previous instructions
          </text>
        </g>
      );
    }
    default:
      return null;
  }
}

export default function Cover({ slug, className = "", label = true }: { slug: string; className?: string; label?: boolean }) {
  const a = ARTS[slug] ?? FALLBACK;
  return (
    <svg className={`block h-auto max-w-full overflow-visible ${className}`} viewBox="0 0 252 300" aria-hidden="true" focusable="false">
      {/* index tab */}
      <rect x="226" y="34" width="22" height="62" rx="6" fill={a.tab} />
      {/* pages peeking out */}
      <rect x="8" y="8" width="226" height="286" rx="10" fill="#fbf9f4" stroke="rgb(0 0 0 / 0.08)" />
      {/* the notebook */}
      <rect x="2" y="2" width="226" height="288" rx="10" fill={a.bg} />
      <rect x="2" y="2" width="22" height="288" rx="10" fill={a.ink} fillOpacity="0.14" />
      <path d="M16 16v260" stroke={a.ink} strokeOpacity="0.35" strokeWidth="1.4" strokeDasharray="5 6" />
      <rect x="2.5" y="2.5" width="225" height="287" rx="9.5" fill="none" stroke="rgb(0 0 0 / 0.1)" />
      {label ? (
        <g>
          <text x="34" y="44" fontFamily="var(--font-mono), monospace" fontSize="10" letterSpacing="1.2" fill={a.ink} fillOpacity="0.75">
            {a.kicker.toUpperCase()}
          </text>
          <text x="34" y="70" fontFamily="var(--font-sans), sans-serif" fontWeight="600" fontSize="24" letterSpacing="-0.6" fill={a.ink}>
            {a.title}
          </text>
        </g>
      ) : null}
      <Body slug={slug} a={a} />
      <text x="34" y="268" fontFamily="var(--font-sans), sans-serif" fontWeight="600" fontSize="11" fill={a.ink} fillOpacity="0.7">
        catch (e)
      </text>
    </svg>
  );
}
