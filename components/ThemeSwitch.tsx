"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";

// Light, dark, or follow the system. The choice is saved in this browser only and applied before the first paint by
// the small script in the layout (lib/theme.ts), so the page never flashes the wrong colours.

type Theme = "system" | "light" | "dark";
const ORDER: Theme[] = ["system", "light", "dark"];
const ICON = { system: "monitor", light: "sun", dark: "moon" } as const;
const LABEL = { system: "Theme: system", light: "Theme: light", dark: "Theme: dark" };

export default function ThemeSwitch({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    const t = document.documentElement.dataset.theme;
    if (t === "light" || t === "dark") setTheme(t);
  }, []);

  const cycle = () => {
    const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
    setTheme(next);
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
  };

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
