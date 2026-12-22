"use client";

import { useEffect, useState } from "react";
import { spec, type Dino } from "./dino";

// The dinosaur you came out as, kept in this browser beside the lessons you've finished (components/learn/progress.ts).

export type You = { name: string; from: number; who: string };
const KEY = "cte:dino";
const EVENT = "cte:dino";

export function readYou(): You | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as You | null;
    return v && typeof v.name === "string" && /^[a-z]{1,40}$/.test(v.name) && typeof v.from === "number" && typeof v.who === "string" ? v : null;
  } catch {
    return null;
  }
}

export function keepYou(you: You) {
  try {
    localStorage.setItem(KEY, JSON.stringify(you));
  } catch {
    /* storage full or blocked: you're just not remembered */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** until you've played, somebody called Maria stands in for you */
export const STAND_IN: You = { name: "mariasaurus", from: 5, who: "maria" };
export const dinoOf = (you: You | null): Dino => {
  const y = you ?? STAND_IN;
  return spec(y.name, { from: y.from, who: y.who });
};

export function useYou() {
  const [you, set] = useState<You | null>(null);
  useEffect(() => {
    const sync = () => set(readYou());
    sync();
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return you;
}
