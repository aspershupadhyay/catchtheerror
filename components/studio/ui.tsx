"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import BaseSelect, { type SelectProps } from "@/components/Select";
import { toneVars } from "@/lib/color";
import type { Tone } from "@/lib/content-schema";

// The studio's parts, in the site's contents style: mono labels, dotted leaders, tiles as markers, quiet paper fields.

/** A row with a dotted leader: "Label ······ value", as on the contents pages. */
export function Leader({
  k,
  v,
  tone = "text-ink",
  className = "",
}: {
  k: ReactNode;
  v: ReactNode;
  tone?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-baseline gap-2 ${className}`}>
      <dt className="text-muted">{k}</dt>
      <span
        aria-hidden="true"
        className="min-w-3 flex-1 border-b-[1.5px] border-dotted border-line-2"
      />
      <dd className={`m-0 text-right ${tone}`}>{v}</dd>
    </div>
  );
}

/** The tile marker: solid (live), outlined (draft), dashed (planned), red and tilted (needs attention). */
export type Mark = "live" | "draft" | "review" | "planned" | "flag";
export function Marker({
  mark,
  tone,
  className = "",
}: {
  mark: Mark;
  tone?: Tone;
  className?: string;
}) {
  const base = "inline-block size-[7px] shrink-0 rounded-[2px] border-[1.5px]";
  const by: Record<Mark, string> = {
    live: "border-ink bg-ink",
    draft: "border-tone-vivid bg-transparent",
    review: "border-blue bg-transparent",
    planned: "border-dashed border-faint bg-transparent",
    flag: "rotate-[14deg] border-red bg-red",
  };
  return (
    <i
      aria-hidden="true"
      className={`${base} ${by[mark]} ${className}`}
      style={tone ? toneVars(tone) : undefined}
    />
  );
}

/** A course's colour square, as before a course title. */
export function Swatch({
  tone,
  className = "size-3.5",
}: {
  tone: Tone;
  className?: string;
}) {
  return (
    <i
      aria-hidden="true"
      className={`inline-block shrink-0 rounded-[4px] bg-tone-card ring-[1.5px] ring-tone-edge ring-inset ${className}`}
      style={toneVars(tone)}
    />
  );
}

export function Field({
  label,
  hint,
  count,
  max,
  error,
  children,
  className = "",
}: {
  label: string;
  hint?: ReactNode;
  count?: number;
  max?: number;
  error?: string | null;
  children: (id: string, describedBy?: string) => ReactNode;
  className?: string;
}) {
  const id = useId();
  const hintId = hint || error ? `${id}-hint` : undefined;
  const over = max !== undefined && count !== undefined && count > max;
  return (
    <div className={className}>
      <label htmlFor={id} className="label flex items-baseline gap-2">
        {label}
        {max !== undefined ? (
          <>
            <span
              aria-hidden="true"
              className="flex-1 border-b-[1.5px] border-dotted border-line-2"
            />
            <span className={over ? "text-pen" : count ? "text-green" : ""}>
              {count ?? 0} / {max}
            </span>
          </>
        ) : null}
      </label>
      <div className="mt-1.5">{children(id, hintId)}</div>
      {error ? (
        <p id={hintId} className="mt-1.5 text-sm text-pen" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** A card of form rows, divided by hairlines: the studio's settings pattern. */
export function Sheet({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`divide-y divide-line overflow-hidden rounded-lg bg-sheet shadow-[0_0_0_1px_var(--color-line),0_1px_2px_rgb(28_27_25/0.04)] ${className}`}
    >
      {children}
    </div>
  );
}

/** One row of a Sheet: the label and its note on the left, the control on the right (stacked on phones, or with
 *  `stack`). With `max`, a running count sits inside the control's top-right corner; give the input room (pr-16). */
export function Row({
  label,
  hint,
  count,
  max,
  stack,
  children,
}: {
  label: string;
  hint?: ReactNode;
  count?: number;
  max?: number;
  stack?: boolean;
  children: (id: string, describedBy?: string) => ReactNode;
}) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const over = max !== undefined && (count ?? 0) > max;
  return (
    <div
      className={`grid gap-x-8 gap-y-3 px-5 py-5 sm:px-6 ${stack ? "" : "sm:grid-cols-[176px_minmax(0,1fr)]"}`}
    >
      <div className={stack ? "" : "sm:pt-2.5"}>
        {stack ? (
          <p className="text-ui font-medium text-ink">{label}</p>
        ) : (
          <label htmlFor={id} className="block text-ui font-medium text-ink">
            {label}
          </label>
        )}
        {hint ? (
          <p id={hintId} className="mt-1 text-sm leading-snug text-muted">
            {hint}
          </p>
        ) : null}
      </div>
      <div className="relative min-w-0">
        {children(id, hintId)}
        {max !== undefined ? (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute right-3 top-3.5 font-mono text-2xs tabular-nums ${over ? "text-pen" : "text-muted"}`}
          >
            {count ?? 0}/{max}
          </span>
        ) : null}
      </div>
    </div>
  );
}

const fieldClass = "field w-full px-3 py-2.5 text-base";

export function Input(props: ComponentProps<"input">) {
  return (
    <input
      {...props}
      className={`${fieldClass} h-11 ${props.className ?? ""}`}
    />
  );
}
export function TextArea(props: ComponentProps<"textarea">) {
  return (
    <textarea
      {...props}
      className={`${fieldClass} resize-y leading-relaxed ${props.className ?? ""}`}
    />
  );
}
/** The site's own dropdown (components/Select.tsx); "h-9" in className picks the compact size. */
export function Select(props: SelectProps) {
  return (
    <BaseSelect
      {...props}
      size={props.size ?? (props.className?.includes("h-9") ? "sm" : "md")}
      className={(props.className ?? "")
        .replace(/\bh-9\b|\btext-sm\b/g, "")
        .trim()}
    />
  );
}

export function Button({
  kind = "ink",
  size,
  busy,
  children,
  ...rest
}: ComponentProps<"button"> & {
  kind?: "ink" | "line" | "quiet" | "danger";
  size?: "sm";
  busy?: boolean;
}) {
  const k = {
    ink: "btn btn-ink",
    line: "btn btn-line",
    quiet: "btn text-ink-2 hocus:bg-sheet-2",
    danger:
      "btn bg-red-wash text-pen shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-pen)_35%,transparent)] hocus:shadow-[inset_0_0_0_1px_var(--color-pen)]",
  }[kind];
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || busy}
      aria-busy={busy || undefined}
      className={`${k} ${size === "sm" ? "btn-sm" : ""} ${rest.className ?? ""}`}
    >
      {busy ? (
        <span
          aria-hidden="true"
          className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent"
        />
      ) : null}
      {children}
    </button>
  );
}

/** A message under a form: a problem (with the list the API gave), or a note. */
export function Notice({
  kind = "error",
  children,
  problems,
}: {
  kind?: "error" | "ok" | "note";
  children: ReactNode;
  problems?: string[];
}) {
  const c = {
    error: "bg-red-wash text-pen",
    ok: "bg-green-wash text-green",
    note: "bg-sheet-2 text-ink-2",
  }[kind];
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-sm px-3.5 py-3 text-sm ${c}`}
    >
      <p>{children}</p>
      {problems?.length ? (
        <ul className="mt-2 list-disc space-y-0.5 pl-5">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** Six boxes for an authenticator code. Pasting a whole code fills them; it submits itself once complete. */
export function CodeInput({
  onComplete,
  disabled,
  autoFocus = true,
  label = "Code from your authenticator app",
}: {
  onComplete: (code: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  label?: string;
}) {
  const [v, setV] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);
  useEffect(() => {
    if (disabled) return;
    if (v.length === 6) onComplete(v);
  }, [v, disabled, onComplete]);
  useEffect(() => {
    if (!disabled) setV((x) => (x.length === 6 ? "" : x));
  }, [disabled]);
  return (
    <div className="relative">
      <input
        ref={ref}
        aria-label={label}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        disabled={disabled}
        value={v}
        onChange={(e) => setV(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className="peer absolute inset-0 z-10 size-full cursor-text opacity-0"
      />
      <div aria-hidden="true" className="grid grid-cols-6 gap-2">
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className={`grid h-14 place-items-center rounded-sm bg-sheet font-mono text-2xl tabular-nums text-ink shadow-[inset_0_0_0_1px_var(--color-line-2)] transition-shadow ${
              i === Math.min(v.length, 5)
                ? "peer-focus:shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
                : ""
            } ${i === 2 ? "mr-2" : ""}`}
          >
            {v[i] ?? <i className="size-1 rounded-full bg-faint" />}
          </span>
        ))}
      </div>
    </div>
  );
}

/** A quiet empty or loading state. */
export function Quiet({ children }: { children: ReactNode }) {
  return <p className="py-16 text-center text-sm text-muted">{children}</p>;
}

/** Where a screen is still arriving: grey shapes where its title and rows will land, never a spinner. */
export function Spinner() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="mx-auto max-w-[760px] pt-16"
    >
      <span className="sk mx-auto block h-9 w-56 rounded-lg" />
      <span className="sk mx-auto mt-4 block h-4 w-96 max-w-full" />
      <div className="mt-12 space-y-3.5 border-t border-line pt-9">
        {[72, 58, 81, 64, 49, 76, 61, 70].map((w, i) => (
          <span key={i} className="flex items-center gap-3">
            <span className="sk size-2.5 shrink-0 rounded-[3px]" />
            <span className="sk h-3.5" style={{ width: `${w}%` }} />
          </span>
        ))}
      </div>
    </div>
  );
}
