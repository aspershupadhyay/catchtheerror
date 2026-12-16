import { PRINCIPLES } from "@/lib/principles";

// The teaching principles, presented as the file they'd be in a repository: LEARN.md, open in an editor.
export default function LearnFile({ full = false, className = "" }: { full?: boolean; className?: string }) {
  return (
    <figure className={`overflow-hidden rounded-xl bg-night text-chalk shadow-float ${className}`}>
      <figcaption className="flex h-11 items-center gap-3 border-b border-white/10 px-4">
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="size-2.5 rounded-full bg-white/15" />
          <i className="size-2.5 rounded-full bg-white/15" />
          <i className="size-2.5 rounded-full bg-white/15" />
        </span>
        <span className="font-mono text-xs text-chalk/70">LEARN.md</span>
        <span className="ml-auto font-mono text-2xs text-chalk/35">{PRINCIPLES.length} rules · markdown</span>
      </figcaption>
      <div className="grid grid-cols-[2.6rem_minmax(0,1fr)] py-5 font-mono text-[13.5px] leading-[1.9] sm:text-[14px]">
        <span className="select-none pr-3 text-right text-chalk/25" aria-hidden="true">
          1
        </span>
        <p className="text-chalk">
          <span className="text-[#ff7a6b]"># </span>LEARN.md
        </p>
        <span className="select-none pr-3 text-right text-chalk/25" aria-hidden="true">
          2
        </span>
        <p className="text-chalk/45">How every lesson here gets made.</p>
        {PRINCIPLES.map((p, i) => (
          <div key={p.title} className="contents">
            <span className="select-none pr-3 pt-3 text-right text-chalk/25" aria-hidden="true">
              {i * (full ? 2 : 1) + 3}
            </span>
            <div className="pt-3">
              <p className="text-chalk">
                <span className="text-[#ff7a6b]">### </span>
                {i + 1}. {p.title}
              </p>
              {full ? <p className="pr-5 font-sans text-[15px] leading-relaxed text-chalk/65">{p.body}</p> : null}
            </div>
          </div>
        ))}
        <span className="select-none pr-3 pt-3 text-right text-chalk/25" aria-hidden="true">
          {PRINCIPLES.length * (full ? 2 : 1) + 3}
        </span>
        <p className="pt-3">
          <span className="inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] animate-blink bg-[#ff7a6b]" aria-hidden="true" />
        </p>
      </div>
    </figure>
  );
}
