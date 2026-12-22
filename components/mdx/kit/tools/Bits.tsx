"use client";

import { useState, type ReactNode } from "react";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";
import { FORMATS, keep, type Format } from "@/lib/mdx/maths";
import { Tool } from "../parts";

const show = (v: number) => (Number.isFinite(v) ? String(Number(v.toPrecision(10))).replace(/^-/, "−") : v < 0 ? "−∞" : "∞");

/** Type a number and see what's left of it when a computer keeps it in fewer bits. */
export function Bits({ label, value, formats = ["fp32", "bf16", "fp16"], range = 1, caption }: { label: string; value: number; formats?: Format[]; /** for the integers: the biggest number they have to hold */ range?: number; caption?: ReactNode }) {
  const [typed, setTyped] = useState(String(value));
  const t = copy.kit.bits;
  const v = Number(typed.replace("−", "-").replace(",", "."));
  const ok = typed.trim() !== "" && Number.isFinite(v);
  return (
    <Tool label={label} caption={caption} className="bits">
      <label className="bits-in">
        <span>{t.type}</span>
        <input className="field" inputMode="decimal" value={typed} maxLength={14} spellCheck={false} autoComplete="off" onChange={(e) => setTyped(e.target.value)} />
      </label>
      <ul>
        {formats.map((f) => {
          const { name, exponent: e } = FORMATS[f];
          const k = keep(ok ? v : 0, f, range);
          const off = Math.abs(k.value - v);
          return (
            <li key={f}>
              <p>
                <b>{name}</b>
                <span>
                  {fill(t.kept, { value: ok ? show(k.value) : "?" })} <em>{!ok ? "" : off === 0 ? t.exact : Number.isFinite(off) ? fill(t.off, { by: Number(off.toPrecision(2)).toString() }) : t.lost}</em>
                </span>
              </p>
              <div aria-hidden="true">
                {[...k.bits].map((b, i) => (
                  <i key={i} className={e === 0 ? "f" : i === 0 ? "s" : i <= e ? "e" : "f"}>
                    {b}
                  </i>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
      {formats.some((f) => FORMATS[f].exponent) ? (
        <p className="bits-key" aria-hidden="true">
          <i className="s" /> {t.sign} <i className="e" /> {t.exponent} <i className="f" /> {t.fraction}
        </p>
      ) : null}
    </Tool>
  );
}
