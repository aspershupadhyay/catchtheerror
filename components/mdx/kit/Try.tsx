import type { ReactNode } from "react";
import copy from "@/content/words.json";

const t = copy.kit.try;

/** A problem to work out, with <Answer> inside it: the answer, worked, behind one press. Numbered down the page. */
export const Try = ({ children }: { children: ReactNode }) => <div className="try">{children}</div>;

export const Answer = ({ children }: { children: ReactNode }) => (
  <details>
    <summary>
      <span>{t.show}</span>
      <span>{t.hide}</span>
    </summary>
    <div>{children}</div>
  </details>
);
