// One drawing per course, so a cover says what the course is about before you read a word. Each is the course's
// core idea reduced to a diagram: the web is a relay of hand-offs, AI reads tiles of text, Git is a graph of
// snapshots, security is a lock made of the house tile, and a system is boxes passing a request along.
// Line art in the course's deep tone, drawn on a 120×90 grid.

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Web() {
  const steps = ["DNS", "TCP", "TLS", "HTTP"];
  return (
    <>
      <rect x="4" y="6" width="112" height="78" rx="6" {...S} />
      <path d="M4 18h112" {...S} />
      <circle cx="11" cy="12" r="1.6" fill="currentColor" />
      <circle cx="17" cy="12" r="1.6" fill="currentColor" />
      <rect x="26" y="9" width="62" height="6" rx="3" {...S} strokeWidth={1.2} />
      {steps.map((t, i) => (
        <g key={t}>
          <rect x={12 + i * 22} y={28 + i * 11} width="20" height="8" rx="2" fill="currentColor" opacity={0.18 + i * 0.12} />
          <text x={22 + i * 22} y={34 + i * 11} textAnchor="middle" fontSize="5" fontFamily="var(--font-mono)" fill="currentColor">
            {t}
          </text>
          {i < 3 ? <path d={`M${32 + i * 22} ${32 + i * 11}h3a2 2 0 0 1 2 2v5`} {...S} strokeWidth={1.1} /> : null}
        </g>
      ))}
      <rect x="84" y="66" width="24" height="10" rx="2" fill="var(--color-red)" />
      <text x="96" y="73" textAnchor="middle" fontSize="5" fontFamily="var(--font-mono)" fill="#fff">
        page
      </text>
    </>
  );
}

function Ai() {
  const rows = [
    [14, 22, 12],
    [26, 10, 18],
    [9, 20, 24],
  ];
  return (
    <>
      {rows.map((r, y) => {
        let x = 6;
        return r.map((w, i) => {
          const el = <rect key={`${y}${i}`} x={x} y={8 + y * 14} width={w} height="10" rx="2.5" {...S} strokeWidth={1.3} />;
          x += w + 3;
          return el;
        });
      })}
      <text x="8" y="66" fontSize="6" fontFamily="var(--font-mono)" fill="currentColor" opacity="0.8">
        un|believ|able
      </text>
      <text x="8" y="76" fontSize="5" fontFamily="var(--font-mono)" fill="currentColor" opacity="0.55">
        3 tokens
      </text>
      {/* a small grid of weights, one lit up */}
      {Array.from({ length: 16 }, (_, k) => (
        <circle key={k} cx={82 + (k % 4) * 9} cy={14 + Math.floor(k / 4) * 9} r="2.6" fill="currentColor" opacity={[0.2, 0.5, 0.3, 0.8][(k * 7) % 4]} />
      ))}
      <rect x="84" y="52" width="10" height="10" rx="2.2" fill="var(--color-red)" transform="rotate(14 89 57)" />
      <path d="M72 30h4M72 57h8" {...S} strokeDasharray="2 2.5" />
    </>
  );
}

function Git() {
  return (
    <>
      <path d="M8 62h104" {...S} />
      <path d="M30 62c0-14 8-22 22-22h22c12 0 18 8 18 22" {...S} />
      {[8, 30, 54, 78, 112].map((x) => (
        <circle key={x} cx={x} cy={62} r="5" {...S} fill="var(--tone)" />
      ))}
      {[52, 74].map((x) => (
        <circle key={x} cx={x} cy={40} r="5" {...S} fill="var(--tone)" />
      ))}
      <rect x="99" y="57" width="10" height="10" rx="2.2" fill="var(--color-red)" transform="rotate(14 104 62)" />
      <rect x="40" y="16" width="34" height="11" rx="5.5" {...S} strokeWidth={1.2} />
      <text x="57" y="23.5" textAnchor="middle" fontSize="5.2" fontFamily="var(--font-mono)" fill="currentColor">
        feature
      </text>
      <path d="M57 27v7" {...S} strokeWidth={1.2} />
      <rect x="88" y="74" width="26" height="11" rx="5.5" fill="currentColor" opacity="0.85" />
      <text x="101" y="81.5" textAnchor="middle" fontSize="5.2" fontFamily="var(--font-mono)" fill="var(--tone)">
        main
      </text>
    </>
  );
}

function Security() {
  const tiles: [number, number][] = [
    [0, 0], [1, 0], [2, 0], [3, 0],
    [0, 1], [3, 1],
    [0, 2], [1, 2], [2, 2], [3, 2],
  ];
  return (
    <>
      <path d="M44 40V28a16 16 0 0 1 32 0v12" {...S} strokeWidth={2.4} />
      {tiles.map(([x, y]) => (
        <rect key={`${x}${y}`} x={38 + x * 11.5} y={40 + y * 11.5} width="9.5" height="9.5" rx="2.2" fill="currentColor" opacity={0.85} />
      ))}
      <rect x="55.2" y="51.5" width="9.5" height="9.5" rx="2.2" fill="var(--color-red)" transform="rotate(14 60 56.25)" />
      <text x="8" y="16" fontSize="5" fontFamily="var(--font-mono)" fill="currentColor" opacity="0.6">
        $2b$12$Kq…
      </text>
      <path d="M8 74h22M90 20h22M92 74h20" {...S} strokeDasharray="1 3" />
    </>
  );
}

function Systems() {
  return (
    <>
      <rect x="4" y="38" width="18" height="14" rx="3" {...S} />
      <rect x="32" y="36" width="20" height="18" rx="4" fill="currentColor" opacity="0.85" />
      {[14, 38, 62].map((y) => (
        <rect key={y} x="64" y={y} width="20" height="14" rx="3" {...S} />
      ))}
      <path d="M22 45h10M52 45c6 0 6-24 12-24M52 45h12M52 45c6 0 6 24 12 24" {...S} />
      <path d="M84 21c8 0 8 24 14 24M84 45h14M84 69c8 0 8-24 14-24" {...S} />
      <ellipse cx="108" cy="36" rx="9" ry="3.5" {...S} />
      <path d="M99 36v18c0 2 4 3.5 9 3.5s9-1.5 9-3.5V36" {...S} />
      <rect x="69" y="65" width="10" height="10" rx="2.2" fill="var(--color-red)" transform="rotate(14 74 70)" />
    </>
  );
}

const ART = { web: Web, ai: Ai, git: Git, security: Security, systems: Systems } as const;

export default function CourseArt({ slug, className = "" }: { slug: string; className?: string }) {
  const Art = ART[slug as keyof typeof ART];
  if (!Art) return null;
  return (
    <svg viewBox="0 0 120 90" className={className} aria-hidden="true">
      <Art />
    </svg>
  );
}
