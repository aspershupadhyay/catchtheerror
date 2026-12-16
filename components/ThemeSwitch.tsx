"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";

// Light, dark, or follow the system. The choice is saved in this browser only and applied before the first paint by
// the small script in the layout (lib/theme.ts), so the page never flashes the wrong colours.

type Theme = "system" | "light" | "dark";
const ORDER: Theme[] = ["system", "light", "dark"];
const ICON = { system: "monitor", light: "sun", dark: "moon" } as const;
const LABEL = { system: "Theme: system", light: "Theme: light", dark: "Theme: dark" };

function apply(next: Theme) {
  const root = document.documentElement;
  try {
    if (next === "system") {
      delete root.dataset.theme;
      localStorage.removeItem("theme");
    } else {
      root.dataset.theme = next;
      localStorage.setItem("theme", next);
    }
  } catch {
    // storage can be blocked; the switch still works for this page
    if (next === "system") delete root.dataset.theme;
    else root.dataset.theme = next;
  }
}

function useTheme() {
  const [theme, setTheme] = useState<Theme>("system");
  useEffect(() => {
    const t = document.documentElement.dataset.theme;
    if (t === "light" || t === "dark") setTheme(t);
  }, []);
  return [theme, (next: Theme) => (setTheme(next), apply(next))] as const;
}

export default function ThemeSwitch({ className = "" }: { className?: string }) {
  const [theme, set] = useTheme();
  const cycle = () => set(ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length]);

  return (
    <button
      type="button"
      onClick={cycle}
      title={LABEL[theme]}
      aria-label={`${LABEL[theme]}. Change theme`}
      className={`grid size-9 place-items-center rounded-lg text-ink-2 transition-colors hover:bg-ink/[0.06] hover:text-ink ${className}`}
    >
      <Icon name={ICON[theme]} size={18} />
    </button>
  );
}

/** The same choice as three words, for the phone menu: Light · Dark · Auto, the chosen one underlined in pen. */
export function ThemeChoices() {
  const [theme, set] = useTheme();
  const opts: [Theme, string][] = [["light", "Light"], ["dark", "Dark"], ["system", "Auto"]];
  return (
    <div role="group" aria-label="Theme" className="flex items-center gap-1">
      {opts.map(([t, label], i) => (
        <span key={t} className="flex items-center gap-1">
          {i ? <span aria-hidden="true" className="text-faint">·</span> : null}
          <button
            type="button"
            aria-pressed={theme === t}
            onClick={() => set(t)}
            className={`h-11 px-1.5 uppercase tracking-[0.06em] ${theme === t ? "text-pen underline decoration-[1.5px] underline-offset-[5px]" : "text-ink-2 hover:text-ink"}`}
          >
            {label}
          </button>
        </span>
      ))}
    </div>
  );
}
