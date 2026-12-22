"use client";

import { CaretUpDown, Check } from "@phosphor-icons/react";
import { Children, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from "react";

// The site's own dropdown, used everywhere in place of the browser's: the same paper, type and focus ring as the
// rest of the page, in light and dark. It takes the same props as a <select> with <option> children, so it drops
// in where one was, and behaves like one for keyboards and screen readers (a listbox): arrows, Home/End, Enter,
// Escape, and typing a letter jumps to the next option starting with it.

type Opt = { value: string; label: ReactNode; text: string; disabled?: boolean };

export type SelectProps = {
  id?: string;
  value: string | number;
  onChange: (e: { target: { value: string } }) => void;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  /** "sm" for compact rows */
  size?: "md" | "sm";
};

const textOf = (n: ReactNode): string =>
  typeof n === "string" || typeof n === "number" ? String(n) : Array.isArray(n) ? n.map(textOf).join("") : isValidElement(n) ? textOf((n.props as { children?: ReactNode }).children) : "";

function options(children: ReactNode): Opt[] {
  const out: Opt[] = [];
  Children.forEach(children, (c) => {
    if (!isValidElement(c)) return;
    const p = (c as ReactElement<{ value?: string | number; children?: ReactNode; disabled?: boolean }>).props;
    const text = textOf(p.children);
    out.push({ value: String(p.value ?? text), label: p.children, text, disabled: p.disabled });
  });
  return out;
}

export default function Select({ id, value, onChange, children, disabled, className = "", size = "md", ...aria }: SelectProps) {
  const opts = options(children);
  const auto = useId();
  const btnId = id ?? `${auto}-btn`;
  const listId = `${auto}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ s: "", t: 0 });
  const current = opts.findIndex((o) => o.value === String(value));
  const chosen = opts[current];

  const pick = (i: number) => {
    const o = opts[i];
    if (!o || o.disabled) return;
    setOpen(false);
    btn.current?.focus();
    if (o.value !== String(value)) onChange({ target: { value: o.value } });
  };
  const show = (at = current) => {
    if (disabled) return;
    setActive(Math.max(0, at));
    setOpen(true);
  };

  // open upwards when there's no room below
  useLayoutEffect(() => {
    if (!open || !wrap.current) return;
    const r = wrap.current.getBoundingClientRect();
    const need = Math.min(320, opts.length * 40 + 12);
    setUp(window.innerHeight - r.bottom < need + 12 && r.top > need + 12);
  }, [open, opts.length]);
  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const step = (from: number, by: number) => {
    let i = from;
    for (let n = 0; n < opts.length; n++) {
      i = (i + by + opts.length) % opts.length;
      if (!opts[i].disabled) return i;
    }
    return from;
  };
  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(k)) {
        e.preventDefault();
        show(k === "ArrowUp" ? step(current, -1) : current);
      }
      return;
    }
    if (k === "Escape" || k === "Tab") {
      if (k === "Escape") e.preventDefault();
      setOpen(false);
    } else if (k === "ArrowDown") (e.preventDefault(), setActive((a) => step(a, 1)));
    else if (k === "ArrowUp") (e.preventDefault(), setActive((a) => step(a, -1)));
    else if (k === "Home") (e.preventDefault(), setActive(step(-1, 1)));
    else if (k === "End") (e.preventDefault(), setActive(step(opts.length, -1)));
    else if (k === "Enter" || k === " ") (e.preventDefault(), pick(active));
    else if (k.length === 1 && /\S/.test(k)) {
      const now = Date.now();
      typed.current = { s: (now - typed.current.t < 600 ? typed.current.s : "") + k.toLowerCase(), t: now };
      const i = opts.findIndex((o, j) => j > active - (typed.current.s.length > 1 ? 1 : 0) && o.text.toLowerCase().startsWith(typed.current.s));
      const any = i >= 0 ? i : opts.findIndex((o) => o.text.toLowerCase().startsWith(typed.current.s));
      if (any >= 0) setActive(any);
    }
  };

  const h = size === "sm" ? "h-9 text-sm" : "h-11 text-base";
  return (
    <div ref={wrap} className={`relative ${className.includes("w-") ? "" : "w-full"} ${className}`}>
      <button
        ref={btn}
        id={btnId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-label={aria["aria-label"]}
        aria-describedby={aria["aria-describedby"]}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
        className={`field flex w-full items-center gap-2 pl-3 pr-2.5 text-left ${h}`}
      >
        <span className="min-w-0 flex-1 truncate">{chosen?.label ?? <span className="text-muted">Choose…</span>}</span>
        <CaretUpDown aria-hidden="true" className="size-4 shrink-0 text-muted" weight="bold" />
      </button>
      {open ? (
        <ul
          ref={list}
          id={listId}
          role="listbox"
          aria-labelledby={btnId}
          tabIndex={-1}
          className={`popover absolute left-0 z-[70] max-h-80 min-w-full overflow-y-auto p-1.5 ${up ? "bottom-full mb-1.5" : "top-full mt-1.5"}`}
        >
          {opts.map((o, i) => {
            const sel = i === current;
            return (
              <li
                key={o.value}
                id={`${listId}-${i}`}
                data-i={i}
                role="option"
                aria-selected={sel}
                aria-disabled={o.disabled || undefined}
                onPointerMove={() => !o.disabled && setActive(i)}
                onPointerDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.preventDefault(); // inside a <label>, the click would go on to press the button and open the list again
                  pick(i);
                }}
                className={`flex min-h-9 cursor-default select-none items-center gap-2.5 rounded-[7px] px-2.5 py-1.5 text-sm ${i === active ? "bg-ink/[0.06] dark:bg-chalk/10" : ""} ${o.disabled ? "opacity-45" : "text-ink"}`}
              >
                <span className="min-w-0 flex-1">{o.label}</span>
                {sel ? <Check aria-hidden="true" weight="bold" className="size-3.5 shrink-0" /> : <span className="size-3.5 shrink-0" />}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
