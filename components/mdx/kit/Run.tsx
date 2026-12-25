"use client";

import { useState } from "react";
import copy from "@/content/words.json";
import type { Showing } from "./runner";

const t = copy.kit.run;

// The Run button on a code box. This is all of it that comes with the page: what it does is in runner.ts, and the Python it runs is
// fetched when somebody first presses it (public/python/).
export default function Run() {
  const [now, setNow] = useState<Showing>("idle");
  return (
    <button
      type="button"
      className="code-run"
      data-now={now}
      onClick={async (e) => {
        const box = e.currentTarget.closest<HTMLElement>("figure.code")!;
        const { press } = await import("./runner");
        press(box, setNow);
      }}
    >
      {now === "idle" ? t.run : t.stop}
    </button>
  );
}
