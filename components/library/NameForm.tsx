"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import copy from "@/content/game.json";
import { NAME_KEY, NAME_MAX } from "@/lib/dig/who";

// Your name, on its way to the first lesson. It's handed over in this tab's own storage, never in the address, so it
// goes nowhere but the lesson. Without a name the lesson just asks for one.

export default function NameForm({ to, go }: { to: string; go: string }) {
  const form = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const send = () => {
    const name = form.current?.querySelector("input")?.value.trim() ?? "";
    try {
      if (name) sessionStorage.setItem(NAME_KEY, name.slice(0, NAME_MAX));
    } catch {
      /* storage blocked: the lesson asks */
    }
    router.push(to);
  };
  const latest = useRef(send);
  latest.current = send;
  useEffect(() => {
    // somebody may have been quicker than the code (lib/theme.ts holds an early press)
    const f = form.current;
    if (!f) return;
    f.dataset.on = "yes";
    if (f.dataset.asked === undefined) return;
    delete f.dataset.asked;
    latest.current();
  }, []);
  return (
    <form
      ref={form}
      className="ask"
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <input aria-label={copy.field} placeholder={copy.field} maxLength={NAME_MAX} autoCapitalize="words" spellCheck={false} enterKeyHint="go" />
      <button className="go">{go}</button>
    </form>
  );
}
