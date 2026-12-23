"use client";

import { useEffect, useState } from "react";
import copy from "@/content/words.json";

// Levenshtein distance, for "did you mean".
function dist(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** "Did you mean /learn/ai?", from the address in the bar. Nothing when no page comes close. */
export default function Suggest({ routes }: { routes: string[] }) {
  const [path, setPath] = useState("");
  useEffect(() => {
    // a path like /100% or /%FF isn't valid percent-encoding: use it as typed rather than crash the 404
    const raw = window.location.pathname;
    let p = raw;
    try {
      p = decodeURIComponent(raw);
    } catch {
      /* keep raw */
    }
    setPath(p.slice(0, 120));
  }, []);
  if (!path) return null;
  const best = routes.map((r) => [r, dist(path.toLowerCase(), r)] as const).sort((a, b) => a[1] - b[1])[0];
  if (!best || best[1] > Math.max(4, path.length * 0.5)) return null;
  return (
    <>
      {copy.lost.maybe} <a href={best[0]}>{best[0]}</a>?
    </>
  );
}
