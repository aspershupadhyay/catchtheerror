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
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" {...P} />
      <path d="m16 16 4 4" {...P} />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" {...P} />
      <path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1" {...P} />
    </>
  ),
  moon: <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" {...P} />,
  monitor: (
    <>
      <rect x="3" y="4.5" width="18" height="12" rx="2.5" {...P} />
      <path d="M9 20h6M12 16.5V20" {...P} />
    </>
  ),
  enter: <path d="M19 6v5a3 3 0 0 1-3 3H6m0 0 3.5-3.5M6 14l3.5 3.5" {...P} />,
  close: <path d="M6 6l12 12M18 6 6 18" {...P} />,
  check: <path d="m5 12.5 4.2 4.2L19 7" {...P} />,
  cross: <path d="M7 7l10 10M17 7 7 17" {...P} />,
  pause: <path d="M9 6v12M15 6v12" {...P} />,
  prev: <path d="M15 6l-6 6 6 6" {...P} />,
  next: <path d="M9 6l6 6-6 6" {...P} />,
  download: <path d="M12 4v11m-5-5 5 5 5-5M5 20h14" {...P} />,
  book: <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z" {...P} />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8" {...P} />
      <path d="M12 8v4.5l3 1.8" {...P} />
    </>
  ),
  plus: <path d="M12 6v12M6 12h12" {...P} />,
  again: <path d="M19 12a7 7 0 1 1-2.1-5M19 4v4h-4" {...P} />,
  chevron: <path d="m7 10 5 5 5-5" {...P} />,
  flask: <path d="M9.5 3.5h5M10.5 3.5v5.2L5.2 18a1.6 1.6 0 0 0 1.4 2.5h10.8a1.6 1.6 0 0 0 1.4-2.5l-5.3-9.3V3.5M7.6 14h8.8" {...P} />,
  tiles: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" {...P} />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" {...P} />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" {...P} />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" transform="rotate(14 16.75 16.75)" {...P} />
    </>
  ),
  type: <path d="M5 6.5V5h14v1.5M12 5v14M9.5 19h5" {...P} />,
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" {...P} />
      <path d="m4.5 7 7.5 6 7.5-6" {...P} />
    </>
  ),
  pen: <path d="m14.5 5.5 4 4M4 20l1-4.5L15.8 4.7a1.4 1.4 0 0 1 2 0l1.5 1.5a1.4 1.4 0 0 1 0 2L8.5 19z" {...P} />,
  bookmark: <path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z" {...P} />,
  person: (
    <>
      <circle cx="12" cy="8.5" r="3.6" {...P} />
      <path d="M5 20c.9-3.800 3.700-5.6 7-5.6s6.100 1.800 7 5.600" {...P} />
    </>
  ),
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 20, className = "" }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg className={`inline-block shrink-0 align-[-0.18em] ${className}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {ICONS[name]}
    </svg>
  );
}
