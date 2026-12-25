import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import copy from "@/content/words.json";
import { sumsIn } from "@/lib/check-answer";
import Check from "./Check";

const t = copy.kit.try;

type Has = { children?: ReactNode };
const isAnswer = (n: ReactNode): n is ReactElement<Has & { words?: boolean }> => isValidElement(n) && n.type === Answer;

/** the plain text of what's on the page */
const text = (n: ReactNode): string => (typeof n === "string" || typeof n === "number" ? String(n) : Array.isArray(n) ? n.map(text).join("") : isValidElement<Has>(n) ? text(n.props.children) : "");
const bold = (n: ReactNode): string[] => (Array.isArray(n) ? n.flatMap(bold) : isValidElement<Has>(n) ? (n.type === "strong" ? [text(n)] : bold(n.props.children)) : []);

/**
 * A problem to work out, with <Answer> inside it: the answer, worked, behind one press. Numbered down the page. If there's a bold number in the
 * answer that isn't in the question, a reader can type theirs and have it checked.
 */
export function Try({ children }: { children: ReactNode }) {
  const parts = Children.toArray(children);
  const question = text(parts.filter((p) => !isAnswer(p)));
  return (
    <div className="try">
      {parts.map((p, i) =>
        isAnswer(p) && !p.props.words && sumsIn(question, bold(p.props.children)).length ? (
          <Fragment key={i}>
            <Check />
            {p}
          </Fragment>
        ) : (
          p
        ),
      )}
    </div>
  );
}

/** `words`: the answer isn't a number, even if there's a bold one in it. */
export const Answer = ({ children }: { children: ReactNode; words?: boolean }) => (
  <details>
    <summary>
      <span>{t.show}</span>
      <span>{t.hide}</span>
    </summary>
    <div>{children}</div>
  </details>
);
