// A hand-drawn wave either side of a small label: "~~~ full curriculum ~~~". Marks a change of section without a
// heavy rule.
const D = `M0 6 ${Array.from({ length: 40 }, (_, i) => `Q ${i * 10 + 5} ${i % 2 ? 12 : 0} ${i * 10 + 10} 6`).join(" ")}`;

function Wave() {
  return (
    <svg viewBox="0 0 400 12" preserveAspectRatio="none" className="h-2.5 min-w-0 flex-1 text-line-2" aria-hidden="true">
      <path d={D} fill="none" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function Divider({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div className={`wrap flex items-center gap-4 ${className}`} role="presentation">
      <Wave />
      <span className="label flex-none">{label}</span>
      <Wave />
    </div>
  );
}
