import type { TocRow } from "@/components/learn/CourseContents";

// One lesson as a card on a map: its book, its number and minutes, its title. The card you point at takes the
// course's colour (the --h/--dl/--k tone set on a parent). Planned lessons have a dashed outline where the book will go.

export default function TocCard({ r, active = false, small = false }: { r: TocRow; active?: boolean; small?: boolean }) {
  const written = !!r.href;
  const meta = r.minutes ? `${r.minutes} min` : "Planned";
  const shell = active
    ? "bg-tone-card ring-1 ring-tone-edge"
    : written
      ? "bg-sheet shadow-paper ring-1 ring-line group-hover:bg-tone-card group-hover:ring-tone-edge"
      : "border-[1.5px] border-dashed border-line-2 group-hover:border-tone-edge group-hover:bg-tone-card";
  return (
    <span className={`flex rounded-xl transition-colors duration-200 ${small ? "gap-3 p-2.5" : "gap-3.5 p-3"} ${shell}`}>
      <span className={`flex-none ${small ? "w-10" : "w-12 sm:w-14"}`}>
        {r.cover ?? <span aria-hidden="true" className="block aspect-[300/380] w-[92%] rounded-md border-[1.5px] border-dashed border-faint" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 font-mono text-2xs uppercase leading-[18px] tracking-[0.04em]">
          <span className="text-muted">{r.code}</span>
          <span aria-hidden="true" className={`min-w-4 flex-1 border-b-[1.5px] border-dotted ${written ? "border-muted/60" : "border-faint"}`} />
          <span className={written ? "text-ink" : "text-muted"}>{meta}</span>
        </span>
        <span
          className={`mt-1 block leading-[21px] transition-colors group-hover:text-tone-deep dark:group-hover:text-tone-cover ${small ? "text-sm" : "text-ui"} ${
            written ? "font-medium text-ink" : "text-ink-2"
          } ${active ? "text-tone-deep dark:text-tone-cover" : ""}`}
        >
          {r.title}
        </span>
      </span>
    </span>
  );
}
