import { MARK, WORDMARK } from "@/lib/brand-paths";

// The mark: seven tiles set out as a C, holding the one tile that's out of place. The red tile is the error, and it
// is also the piece you're about to understand: hover the logo and it clicks square. Ink tiles take currentColor, so
// the mark works on any surface.
export function Mark({ className = "", title }: { className?: string; title?: string }) {
  const { red } = MARK;
  return (
    <svg
      className={`mark ${className}`}
      viewBox={`0 0 ${MARK.size} ${MARK.size}`}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {MARK.tiles.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={MARK.t} height={MARK.t} rx={MARK.r} fill="currentColor" />
      ))}
      <rect
        className="origin-center rotate-[14deg] transition-transform duration-500 ease-spring [transform-box:fill-box] group-hover:rotate-0 group-hover:-translate-x-[3%]"
        x={red.x}
        y={red.y}
        width={red.t}
        height={red.t}
        rx={red.r}
        fill="var(--color-red)"
      />
    </svg>
  );
}

// The wordmark: lowercase and tight, with the same red tile standing in for the o of "error".
export function Wordmark({ className = "", title }: { className?: string; title?: string }) {
  const { tile } = WORDMARK;
  return (
    <svg
      className={`wordmark ${className}`}
      viewBox={`0 ${WORDMARK.top} ${WORDMARK.w} ${WORDMARK.h}`}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path d={WORDMARK.text} fill="currentColor" />
      <rect
        className="origin-center rotate-[14deg] transition-transform duration-500 ease-spring [transform-box:fill-box] group-hover:rotate-0"
        x={tile.x}
        y={tile.y}
        width={tile.t}
        height={tile.t}
        rx={tile.r}
        fill="var(--color-red)"
      />
    </svg>
  );
}

export function Lockup({ className = "" }: { className?: string }) {
  return (
    <span className={`group inline-flex items-center gap-2.5 ${className}`}>
      <Mark className="h-7 w-auto" />
      <Wordmark className="h-[18px] w-auto" />
    </span>
  );
}
