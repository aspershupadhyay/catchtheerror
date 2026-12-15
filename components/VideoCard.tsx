import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { cap, day, isoDay, sentence } from "@/lib/format";
import { thumb, type Video } from "@/lib/videos";

// A catch, as a card: the frame, the claim, and on hover (or focus) the catch slides up over the frame.
export default function VideoCard({ v, priority = false, headingLevel = 3 }: { v: Video; priority?: boolean; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="vcard">
      <Link href={`/watch/${v.slug}`} className="vcard-link">
        <div className="vcard-media">
          <Image
            src={thumb(v)}
            alt=""
            width={540}
            height={960}
            sizes="(max-width: 700px) 70vw, (max-width: 1100px) 33vw, 260px"
            priority={priority}
          />
          <span className="vcard-badge mono">
            <Icon name="play" size={12} /> {v.short ? "short" : "video"}
          </span>
          {v.catch ? (
            <span className="vcard-catch">
              <span className="mono">the catch</span>
              {cap(sentence(v.catch.replace(/^\d+\.\s*/, ""), 130))}
            </span>
          ) : null}
        </div>
        <p className="vcard-meta mono">
          <time dateTime={isoDay(v.published)}>{day(v.published)}</time>
          {v.sources.length ? <span> · {v.sources.length} {v.sources.length === 1 ? "source" : "sources"}</span> : null}
        </p>
        <H className="vcard-title">{v.claim}</H>
      </Link>
    </article>
  );
}
