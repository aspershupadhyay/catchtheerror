"use client";

import { toneHex } from "@/lib/color";
import {
  COVER_ARTS,
  TONES,
  type CoverArt,
  type Tone,
} from "@/lib/content-schema";
import { HUES } from "@/lib/color";

// A book as it will print, before it's saved: the drawing in the colour (pre-rendered for every pair at build time,
// /covers/art-<art>-<tone>.svg) with the title set on it the way components/Cover.tsx sets it.

export function BookPreview({
  art,
  tone,
  title,
  kicker,
  className = "w-40",
}: {
  art: CoverArt;
  tone: Tone;
  title: string;
  kicker: string;
  className?: string;
}) {
  return (
    <div
      className={`@container relative aspect-[300/380] ${className}`}
      aria-label={`Cover: ${title}`}
      role="img"
    >
      <img
        src={`/covers/art-${art}-${tone}.svg`}
        alt=""
        width={300}
        height={380}
        className="absolute inset-0 size-full select-none"
        draggable={false}
      />
      <div
        className="absolute left-[13%] right-[25%] top-[7%] mix-blend-multiply"
        style={{ color: toneHex(tone, "deep") }}
      >
        <p className="font-mono text-[max(6px,3.3cqw)] uppercase leading-none tracking-[0.12em] opacity-80">
          {kicker}
        </p>
        <p
          className={`mt-[3cqw] hyphens-manual font-pixel leading-[0.95] tracking-[-0.01em] [overflow-wrap:normal] ${title.length <= 5 ? "text-[21cqw]" : "text-[13cqw]"}`}
        >
          {title || "Title"}
        </p>
      </div>
    </div>
  );
}

/** Six colours, each with what it's for. */
export function TonePicker({
  value,
  onChange,
  disabled,
}: {
  value: Tone;
  onChange: (t: Tone) => void;
  disabled?: boolean;
}) {
  return (
    <div>
      <div
        role="radiogroup"
        aria-label="Colour"
        className="flex flex-wrap gap-2"
      >
        {TONES.map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={value === t}
            disabled={disabled}
            onClick={() => onChange(t)}
            className={`flex h-9 items-center gap-2 rounded-sm px-3 font-mono text-2xs uppercase tracking-label transition-shadow disabled:opacity-50 ${
              value === t
                ? "bg-sheet shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
                : "shadow-[inset_0_0_0_1px_var(--color-line-2)] hover:shadow-[inset_0_0_0_1px_var(--color-ink)]"
            }`}
          >
            <i
              className="size-3.5 rounded-[4px]"
              style={{
                background: toneHex(t, "cover"),
                boxShadow: `inset 0 0 0 1.5px ${toneHex(t, "edge")}`,
              }}
            />
            {t}
          </button>
        ))}
      </div>
      <p className="mt-2.5 text-sm text-muted" aria-live="polite">
        <span className="capitalize text-ink-2">{value}</span> · {HUES[value].feel.split(". ")[0]}
      </p>
    </div>
  );
}

/** Every drawing, in the chosen colour. */
export function ArtPicker({
  value,
  tone,
  onChange,
  disabled,
}: {
  value: CoverArt;
  tone: Tone;
  onChange: (a: CoverArt) => void;
  disabled?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Cover drawing"
      className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6"
    >
      {(Object.keys(COVER_ARTS) as CoverArt[]).map((a) => (
        <button
          key={a}
          type="button"
          role="radio"
          aria-checked={value === a}
          aria-label={`${a}: ${COVER_ARTS[a]}`}
          disabled={disabled}
          onClick={() => onChange(a)}
          className={`group rounded-sm p-1.5 text-left transition-shadow disabled:opacity-50 ${value === a ? "bg-sheet shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "hover:bg-sheet"}`}
        >
          <img
            src={`/covers/art-${a}-${tone}.svg`}
            alt=""
            width={300}
            height={380}
            loading="lazy"
            className="aspect-[300/380] w-full"
          />
          <span className="label mt-1 block truncate text-center">{a}</span>
        </button>
      ))}
    </div>
  );
}
