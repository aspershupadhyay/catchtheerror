import Cover from "@/components/Cover";
import { lessonBySlug } from "@/lib/courses";

// The desk around the home page's headline: stacks of real lesson notebooks, each with the question it answers stuck
// on top. The questions are read from the lessons themselves, so they're always the current ones.

type Note = "sticky" | "sky" | "rose" | "sage";
const NOTE: Record<Note, string> = { sticky: "bg-sticky", sky: "bg-[#dfe8f3]", rose: "bg-[#f6ddd6]", sage: "bg-[#e2e8d8]" };

export function Notebooks({
  slugs,
  note = "sticky",
  className = "",
  tilt = -8,
}: {
  /** one or two lesson slugs: the first sits on top */
  slugs: [string] | [string, string];
  note?: Note;
  className?: string;
  tilt?: number;
}) {
  const [top, under] = slugs;
  const lesson = lessonBySlug(top);
  if (!lesson) return null;
  return (
    // position comes from the caller (absolute on the desk, relative in the swipe row): the covers are placed inside
    <div className={`h-[262px] w-[262px] ${className}`}>
      {under ? (
        <Cover
          slug={under}
          label={false}
          className="absolute left-[86px] top-[14px] w-[148px] drop-shadow-[0_18px_22px_rgb(48_36_22/0.22)]"
          style={{ rotate: `${-tilt * 0.9}deg` }}
        />
      ) : null}
      <Cover
        slug={top}
        label={false}
        className="absolute left-0 top-0 w-[160px] drop-shadow-[0_18px_22px_rgb(48_36_22/0.25)]"
        style={{ rotate: `${tilt}deg` }}
      />
      <p
        className={`absolute left-[44px] top-[148px] w-[180px] rotate-[-2.5deg] px-4 pb-4 pt-3 text-[15px] font-[520] leading-[1.25] tracking-snug text-paper-ink shadow-[0_14px_20px_-8px_rgb(48_36_22/0.4)] ${NOTE[note]}`}
      >
        <span className="mb-1.5 block font-mono text-[9px] font-normal uppercase tracking-label opacity-55">
          {lesson.course.short} · {lesson.code}
        </span>
        {lesson.question}
      </p>
    </div>
  );
}
