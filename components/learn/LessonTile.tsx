"use client";

import { useDone } from "@/components/learn/progress";
import { Tile } from "@/components/Tiles";

// A lesson's tile on cards and lists: solid once you've finished it in this browser.
export default function LessonTile({ slug, className = "" }: { slug: string; className?: string }) {
  const done = useDone().includes(slug);
  return (
    <>
      <Tile state={done ? "done" : "open"} className={className} />
      {done ? <span className="sr-only">Done.</span> : null}
    </>
  );
}
