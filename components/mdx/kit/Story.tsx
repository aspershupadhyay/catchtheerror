import type { ReactNode } from "react";
import copy from "@/content/dig.json";

// Where a lesson touches the real world: how it opens, and what somebody does with it in a job.

/** <Story when="4 October 2021" source="Meta" href="…">: something that really happened because of this idea. */
export function Story({ when, source, href, children }: { when: string; source: string; href: string; children: ReactNode }) {
  if (!when?.trim() || !source?.trim() || !/^https:\/\//.test(href ?? "")) throw new Error("<Story>: needs when, source and an https href");
  return (
    <aside className="story" aria-label={copy.kit.story}>
      <p className="when">{when}</p>
      <div>{children}</div>
      <p className="from">
        {copy.kit.from}{" "}
        <a href={href} target="_blank" rel="noopener noreferrer">
          {source}
        </a>
      </p>
    </aside>
  );
}

/** <AtWork>: who runs into this in a real job, and what they do about it. */
export function AtWork({ children }: { children: ReactNode }) {
  return (
    <aside className="at-work" aria-label={copy.kit.work}>
      <h3>{copy.kit.work}</h3>
      {children}
    </aside>
  );
}
