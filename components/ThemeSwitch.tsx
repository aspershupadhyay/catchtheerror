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
      aria-label={`${LABEL[theme]}. Change theme`}
      className={className}
    >
      <Icon name={ICON[theme]} size={21} />
    </button>
  );
}

/** The same choice as three words. */
function ThemeChoices() {
  const [theme, set] = useTheme();
  const opts: [Theme, string][] = [["light", "Light"], ["dark", "Dark"], ["system", "Auto"]];
  return (
    <div role="group" aria-label="Theme">
      {opts.map(([t, label]) => (
        <button key={t} type="button" aria-pressed={theme === t} onClick={() => set(t)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function SearchButton() {
  return (
    <button type="button" data-search className="underline" onClick={() => dispatchEvent(new Event("cte:search"))}>
      Search the site
    </button>
  );
}

/** What the top of the page has no room for on a phone: in the footer, and in a lesson's list of lessons. */
export function PhoneTools() {
  return (
    <div className="phone">
      <SearchButton />
      <ThemeChoices />
    </div>
  );
}
