// A small, consistent icon set: 24px grid, 1.6 stroke, round joins. Decorative: the parent carries the label.
const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const ICONS = {
  youtube: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="4" {...P} />
      <path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" {...P} />
      <circle cx="12" cy="12" r="4" {...P} />
      <circle cx="17" cy="7" r="1.1" fill="currentColor" />
    </>
  ),
  rss: (
    <>
      <path d="M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14" {...P} />
      <circle cx="6" cy="18" r="1.4" fill="currentColor" />
    </>
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" {...P} />,
  external: <path d="M8 16 16 8M9.5 8H16v6.5" {...P} />,
  play: <path d="M8 5.5v13l11-6.5z" fill="currentColor" />,
  menu: <path d="M4 9h16M4 15h16" {...P} />,
  close: <path d="M6 6l12 12M18 6 6 18" {...P} />,
  check: <path d="m5 12.5 4.2 4.2L19 7" {...P} />,
  cross: <path d="M7 7l10 10M17 7 7 17" {...P} />,
  pause: <path d="M9 6v12M15 6v12" {...P} />,
  prev: <path d="M15 6l-6 6 6 6" {...P} />,
  next: <path d="M9 6l6 6-6 6" {...P} />,
  download: <path d="M12 4v11m-5-5 5 5 5-5M5 20h14" {...P} />,
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 20, className = "" }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {ICONS[name]}
    </svg>
  );
}
