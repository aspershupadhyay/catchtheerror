import Image from "next/image";
import type { ReactNode } from "react";
import { day } from "@/lib/format";
import { thumb, type Video } from "@/lib/videos";

// Objects on the desk. Real things the brand is made of: the receipt (our sources, itemised), the sticky note (the
// question we always ask), the phone (where the catches live). Built in HTML and CSS, so they're crisp, light and
// readable by search engines; they're decorative, so they're hidden from screen readers where they repeat content.

/** A thermal receipt for one catch: what we checked, itemised. */
export function Receipt({ v, no, className = "" }: { v: Video; no: number; className?: string }) {
  const rows: [string, string][] = [
    ["fine print read", "yes"],
    ["sources checked", String(v.sources.length || "—")],
    ["claim pitched fairly", "yes"],
    ["hype", "0.00"],
  ];
  return (
    <div
      className={`torn w-[248px] bg-paper px-5 pb-7 pt-6 font-mono text-[11.5px] leading-[1.55] text-paper-ink uppercase drop-shadow-[0_18px_24px_rgb(48_36_22/0.22)] ${className}`}
      aria-hidden="true"
    >
      <p className="text-center text-[13px] font-bold tracking-[0.18em]">catch the error</p>
      <p className="mt-0.5 text-center text-[10px] tracking-wider opacity-60">
        receipt no. {String(no).padStart(3, "0")} · {day(v.published)}
      </p>
      <p className="my-2.5 border-t border-dashed border-paper-ink/40" />
      <p className="normal-case">
        <span className="block text-[10px] uppercase tracking-wider opacity-60">claim</span>
        {v.claim}
      </p>
      <p className="my-2.5 border-t border-dashed border-paper-ink/40" />
      {rows.map(([k, val]) => (
        <p key={k} className="flex items-baseline gap-1.5">
          <span>{k}</span>
          <i className="flex-1 border-b border-dotted border-paper-ink/40" />
          <span>{val}</span>
        </p>
      ))}
      <p className="my-2.5 border-t border-dashed border-paper-ink/40" />
      <p className="flex items-baseline gap-1.5 text-[13px] font-bold">
        <span>CATCH</span>
        <i className="flex-1 border-b border-dotted border-paper-ink/40" />
        <span className="text-[#c0291d]">1</span>
      </p>
      <p className="my-2.5 border-t border-dashed border-paper-ink/40" />
      <p className="text-center text-[10px] tracking-wider opacity-60">thank you for checking</p>
      <p className="barcode mx-auto mt-3 h-9 w-[86%] text-paper-ink" />
    </div>
  );
}

export function Sticky({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative w-[200px] bg-sticky px-5 pb-6 pt-7 font-serif text-[21px] italic leading-[1.15] text-paper-ink shadow-[0_1px_1px_rgb(0_0_0/0.06),0_18px_28px_-16px_rgb(80_60_0/0.45)] [clip-path:polygon(0_0,100%_0,100%_92%,93%_100%,0_100%)] ${className}`}
      aria-hidden="true"
    >
      <span className="absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rotate-[-3deg] bg-white/55 shadow-[0_1px_2px_rgb(0_0_0/0.08)] backdrop-blur-[1px]" />
      {children}
    </div>
  );
}

/** A phone showing one short, with its runtime chip. */
export function Phone({ v, className = "" }: { v: Video; className?: string }) {
  return (
    <div
      className={`relative w-[170px] rounded-[26px] bg-night p-[7px] shadow-float ring-1 ring-black/40 ${className}`}
      aria-hidden="true"
    >
      <div className="relative aspect-[9/19] overflow-hidden rounded-[20px] bg-night-2">
        <Image src={thumb(v)} alt="" width={270} height={480} sizes="180px" className="size-full object-cover" />
        <span className="absolute left-1/2 top-2 h-4 w-14 -translate-x-1/2 rounded-full bg-night" />
        <span className="absolute bottom-3 left-3 rounded-[5px] bg-night/75 px-1.5 py-0.5 font-mono text-[10px] text-chalk">▶ short</span>
      </div>
    </div>
  );
}
