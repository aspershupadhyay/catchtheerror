import type { ReactNode } from "react";
import home from "@/content/home.json";

// The home page's words live in content/home.json; {braces} in them are filled in here.
export const HOME = home;

export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, k) => String(values[k] ?? all));

/** Two versions of the same block in the same space, so nothing below moves when one replaces the other. */
export function Swap({ on, before, after, className = "" }: { on: boolean; before: ReactNode; after: ReactNode; className?: string }) {
  return (
    <div className={`grid *:[grid-area:1/1] ${className}`}>
      <div className={on ? "invisible" : undefined}>{before}</div>
      <div className={on ? "hm-rise" : "invisible"}>{after}</div>
    </div>
  );
}

/** The red pen: a word struck through with the right one written above it. */
export function Fixed({ was, now }: { was: string; now: string }) {
  return (
    <span className="hm-old">
      <s className="no-underline">{was}</s>
      <svg className="hm-strike" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 12C22 6 46 13 72 7 84 5 94 7 100 4 95 10 85 9 73 11 48 17 22 11 0 14Z" />
      </svg>
      <ins className="hm-fix">{now}</ins>
    </span>
  );
}
