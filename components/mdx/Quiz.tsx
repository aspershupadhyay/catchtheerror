"use client";

import { useId, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import Raised from "@/components/mdx/Raised";
import { announceCheckpoint } from "@/components/mdx/kit/Interactive";

// One question to check yourself. A real radio group (arrow keys work), feedback announced to screen readers.
// Styled as a sheet: options are rows with a lettered key; after checking, the right row gets a green tick and a
// wrong pick gets the red pen.
export default function Quiz({ question, options, answer, explain }: { question: string; options: string[]; answer: number; explain: string }) {
  const id = useId();
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const right = checked && picked === answer;

  return (
    <form
      ref={form}
      data-checkpoint
      className="quiz overflow-hidden inked"
      onSubmit={(e) => {
        e.preventDefault();
        if (picked === null) return;
        setChecked(true);
        if (!form.current?.hasAttribute("data-answered")) {
          form.current?.setAttribute("data-answered", "");
          announceCheckpoint();
        }
      }}
    >
      <fieldset className="min-w-0 px-5 pt-5 sm:px-6 sm:pt-6">
        <legend className="contents">
          <span className="label block">One last thing</span>
          <span className="ask">
            <Raised>{question}</Raised>
          </span>
        </legend>
        <div className="mt-4 flex flex-col gap-2">
          {options.map((o, i) => {
            const isAnswer = checked && i === answer;
            const isMiss = checked && i === picked && i !== answer;
            return (
              <label
                key={o}
                className={`group relative flex cursor-pointer items-start gap-3 rounded-md px-3.5 py-3 text-[0.94em] leading-snug ring-2 ring-inset transition-[background-color,box-shadow] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue ${
                  isAnswer
                    ? "bg-green-wash ring-green"
                    : isMiss
                      ? "bg-red-wash ring-red"
                      : "ring-line-2 hover:bg-sheet-2/60 has-[:checked]:bg-sheet-2 has-[:checked]:ring-ink"
                }`}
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
                  className="sr-only"
                />
                <span
                  className={`grid size-6 flex-none place-items-center rounded-[6px] text-2xs font-head ring-1 ${
                    isAnswer
                      ? "bg-green text-sheet ring-green"
                      : isMiss
                        ? "bg-red text-white ring-red"
                        : "bg-sheet text-muted ring-line-2 group-has-[:checked]:bg-ink group-has-[:checked]:text-desk group-has-[:checked]:ring-ink"
                  }`}
                  aria-hidden="true"
                >
                  {isAnswer ? <Icon name="check" size={13} /> : isMiss ? <Icon name="cross" size={13} /> : String.fromCharCode(65 + i)}
                </span>
                <span className={`pt-0.5 text-ink ${isMiss ? "line-through decoration-red decoration-2" : ""}`}>
                  <Raised>{o}</Raised>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="mt-5 flex flex-col gap-3 px-5 pb-5 sm:flex-row sm:items-start sm:px-6 sm:pb-6">
        <button type="submit" className="btn btn-ink flex-none disabled:bg-transparent disabled:text-ink-2 disabled:opacity-100 disabled:ring-2 disabled:ring-line-2 disabled:ring-inset" disabled={picked === null}>
          Check answer
        </button>
        <p className="text-[0.9em] leading-relaxed text-ink-2 empty:hidden sm:pt-2" aria-live="polite">
          {checked ? (
            <>
              <strong className={right ? "text-green" : "text-pen"}>{right ? "Correct. " : "Not quite. "}</strong>
              <Raised>{explain}</Raised>
            </>
          ) : null}
        </p>
      </div>
    </form>
  );
}
