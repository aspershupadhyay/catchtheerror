import Image from "next/image";
import Link from "next/link";
import { cap, day, isoDay, sentence } from "@/lib/format";
import { thumb, type Video } from "@/lib/videos";

// A catch, as a card: the frame, the claim, and the catch underneath in the pen's colour.
export default function VideoCard({
  v,
  priority = false,
  headingLevel = 3,
  showCatch = true,
}: {
  v: Video;
  priority?: boolean;
  headingLevel?: 2 | 3;
  showCatch?: boolean;
}) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="group">
      <Link href={`/watch/${v.slug}`} className="block no-underline">
        <div className="relative aspect-[9/14] overflow-hidden rounded-md bg-sheet-2 shadow-paper ring-1 ring-ink/5 transition-[box-shadow,translate] duration-300 ease-out group-hover:-translate-y-1 group-hover:shadow-lift">
          <Image
            src={thumb(v)}
            alt=""
            width={540}
            height={960}
            sizes="(max-width: 640px) 70vw, (max-width: 1100px) 32vw, 260px"
            priority={priority}
            className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute bottom-2.5 left-2.5 rounded-[5px] bg-night/75 px-1.5 py-0.5 font-mono text-[10px] tracking-wide text-chalk backdrop-blur-sm">
            ▶ {v.short ? "short" : "video"}
          </span>
        </div>
        <p className="label mt-3.5">
          <time dateTime={isoDay(v.published)}>{day(v.published)}</time>
          {v.sources.length ? <span> · {v.sources.length} src</span> : null}
        </p>
        <H className="mt-1.5 text-[16.5px] font-[580] leading-snug tracking-tight text-ink decoration-line-2 underline-offset-[0.2em] group-hover:underline">
          {v.claim}
        </H>
        {showCatch && v.catch ? (
          <p className="mt-2 text-sm leading-snug text-ink-2">
            <span className="pen-note mr-1">catch:</span>
            {cap(sentence(v.catch.replace(/^\d+\.\s*/, ""), 96))}
          </p>
        ) : null}
      </Link>
    </article>
  );
}
