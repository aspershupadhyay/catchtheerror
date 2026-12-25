"use client";

import { useEffect, useRef, useState } from "react";
import copy from "@/content/words.json";
import type { Showing } from "./runner";

const t = copy.kit.run;

// The Run button on a code box. This is all of it that comes with the page: what it does is in runner.ts, and the Python it runs is
// fetched when somebody first presses it (public/python/).
export default function Run() {
  const [now, setNow] = useState<Showing>("idle");
  const me = useRef<HTMLButtonElement>(null);
  // Python can be up before the press: when a mouse rests on the program, or if this reader has run one before. It's a few megabytes, so not
  // for a finger that's only scrolling by, and not for somebody who has asked their browser to save data.
  useEffect(() => {
    const box = me.current?.closest<HTMLElement>("figure.code");
    if (!box || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const warm = () => void import("./runner").then((m) => m.warm(box));
    let timer = 0;
    const rest = (e: PointerEvent) => {
      if (e.pointerType === "mouse") timer = window.setTimeout(warm, 250);
    };
    const leave = () => clearTimeout(timer);
    box.addEventListener("pointerenter", rest);
    box.addEventListener("pointerleave", leave);
    let again = false;
    try {
      again = matchMedia("(hover: hover)").matches && localStorage.getItem("ran-python") === "1";
    } catch {
      /* a browser that keeps nothing */
    }
    const later = again ? window.setTimeout(warm, 1500) : 0;
    return () => {
      clearTimeout(timer);
      clearTimeout(later);
      box.removeEventListener("pointerenter", rest);
      box.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <button
      ref={me}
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
