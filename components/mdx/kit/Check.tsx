"use client";

import { useId, useRef, useState } from "react";
import copy from "@/content/words.json";
import { check, sumsIn } from "@/lib/check-answer";
import { fill } from "@/lib/words";

const t = copy.kit.try;

/** A place to type an exercise's answer and be told if it's right. What's right is read from the worked answer below it (lib/check-answer.ts). */
export default function Check() {
  const form = useRef<HTMLFormElement>(null);
  const found = useRef(new Set<number>());
  const [said, setSaid] = useState<{ text: string; right: boolean } | null>(null);
  const id = useId();

  const look = () => {
    const box = form.current!.closest(".try")!;
    const answer = box.querySelector("details")!;
    const question = [...box.children].filter((e) => e !== answer && e !== form.current).map((e) => e.textContent).join(" ");
    const sums = sumsIn(question, [...answer.querySelectorAll("strong")].map((e) => e.textContent));
    const typed = form.current!.querySelector("input")!;
    if (!typed.value.trim()) return typed.focus();
    const v = check(typed.value, sums);
    if (v.is !== "right") return setSaid({ text: t[v.is], right: false });
    found.current.add(v.at);
    const left = sums.length - found.current.size;
    const shown = sums[v.at].shown;
    setSaid({ text: fill(left ? (left === 1 ? t.oneMore : t.more) : sums.length > 1 ? t.all : t.right, { shown, n: left }), right: true });
    if (left) typed.select();
  };

  return (
    <form
      ref={form}
      className="check"
      onSubmit={(e) => {
        e.preventDefault();
        look();
      }}
    >
      <label htmlFor={id}>{t.yours}</label>
      <input id={id} type="text" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={30} onChange={() => setSaid(null)} aria-describedby={`${id}s`} />
      <button type="submit">{t.check}</button>
      <output id={`${id}s`} data-right={said ? said.right : undefined}>
        {said?.text}
      </output>
    </form>
  );
}
