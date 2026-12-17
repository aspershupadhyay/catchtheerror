"use client";

// On a phone, once you're reading: a small bar near the bottom, where a thumb finds it, to step between the lesson's
// sections or open their list.

type Props = { shown: boolean; at: number; total: number; onStep: (by: -1 | 1) => void; onList: () => void };

export default function Dock({ shown, at, total, onStep, onList }: Props) {
  if (!total) return null;
  return (
    <div className="rd-dock" data-on={shown} inert={!shown}>
      <button type="button" className="rd-btn" aria-label="Previous section" disabled={at < 0} onClick={() => onStep(-1)}>
        <svg viewBox="0 0 18 18" aria-hidden="true">
          <path d="M11 5 7 9l4 4" />
        </svg>
      </button>
      <button type="button" className="where" onClick={onList} aria-label="Sections">
        {at < 0 ? `${total} sections` : `Section ${at + 1} of ${total}`}
      </button>
      <button type="button" className="rd-btn" aria-label="Next section" disabled={at >= total - 1} onClick={() => onStep(1)}>
        <svg viewBox="0 0 18 18" aria-hidden="true">
          <path d="m7 5 4 4-4 4" />
        </svg>
      </button>
    </div>
  );
}
