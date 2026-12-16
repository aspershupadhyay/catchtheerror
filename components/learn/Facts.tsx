// A few facts about a course or the library, set like a book's colophon: label, dotted leader, value.
export default function Facts({ rows, className = "" }: { rows: [label: string, value: string][]; className?: string }) {
  return (
    <dl className={`font-mono text-2xs uppercase tracking-[0.06em] ${className}`}>
      {rows.map(([k, v]) => (
        <div key={k} className="flex h-7 items-baseline gap-2">
          <dt className="text-muted">{k}</dt>
          <span aria-hidden="true" className="min-w-4 flex-1 border-b border-dotted border-faint" />
          <dd className="text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
