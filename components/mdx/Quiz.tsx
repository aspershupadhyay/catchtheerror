"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/Icon";

// One question to check yourself. A real radio group (arrow keys work), feedback announced to screen readers.
export default function Quiz({
  question,
  options,
  answer,
  explain,
}: {
  question: string;
  options: string[];
  answer: number;
  explain: string;
}) {
  const id = useId();
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const right = checked && picked === answer;

  return (
    <form
      className={`quiz${checked ? (right ? " is-right" : " is-wrong") : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (picked !== null) setChecked(true);
      }}
    >
      <fieldset>
        <legend>
          <span className="quiz-label mono">check yourself</span>
          <span className="quiz-q">{question}</span>
        </legend>
        <div className="quiz-options">
          {options.map((o, i) => (
            <label
              key={o}
              className={`quiz-option${checked && i === answer ? " is-answer" : ""}${checked && i === picked && i !== answer ? " is-miss" : ""}`}
            >
              <input
                type="radio"
                name={id}
                value={i}
                checked={picked === i}
                onChange={() => {
                  setPicked(i);
                  setChecked(false);
                }}
              />
              <span className="quiz-key mono">{String.fromCharCode(65 + i)}</span>
              <span>{o}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="quiz-foot">
        <button type="submit" className="btn btn-sm btn-ink" disabled={picked === null}>
          Check
        </button>
        <p className="quiz-result" aria-live="polite">
          {checked ? (
            <>
              <Icon name={right ? "check" : "cross"} size={18} />
              <strong>{right ? "Caught it." : "Not quite."}</strong> {explain}
            </>
          ) : null}
        </p>
      </div>
    </form>
  );
}
