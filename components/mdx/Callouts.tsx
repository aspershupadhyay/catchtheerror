import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { thumb, videoBySlug } from "@/lib/videos";

// The lesson toolkit. Every lesson is built around a mistake, so <Mistake> is the star.

export function Mistake({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="callout callout-mistake" aria-label="Common error">
      <p className="callout-label mono">
        <Icon name="cross" size={16} /> common error
      </p>
      <p className="callout-title">
        <span className="squiggle">{title}</span>
      </p>
      <div className="callout-body">{children}</div>
    </aside>
  );
}

export function Fix({ title = "Do this instead", children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="callout callout-fix" aria-label={title}>
      <p className="callout-label mono">
        <Icon name="check" size={16} /> {title.toLowerCase()}
      </p>
      <div className="callout-body">{children}</div>
    </aside>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <aside className="callout callout-note" aria-label="Note">
      <p className="callout-label mono">note</p>
      <div className="callout-body">{children}</div>
    </aside>
  );
}

// A line to remember, set in the highlighter.
export function Key({ children }: { children: ReactNode }) {
  return (
    <p className="key">
      <mark>{children}</mark>
    </p>
  );
}

export function Figure({ caption, children }: { caption?: ReactNode; children: ReactNode }) {
  return (
    <figure className="figure">
      {children}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

// A card that points at one of our videos.
export function Watch({ slug, note }: { slug: string; note?: string }) {
  const v = videoBySlug(slug);
  if (!v) return null;
  return (
    <Link href={`/watch/${v.slug}`} className="watch-card">
      <Image src={thumb(v)} alt="" width={90} height={160} className="watch-card-img" />
      <span className="watch-card-text">
        <span className="mono watch-card-kicker">
          <Icon name="play" size={14} /> {note ?? "watch the catch"}
        </span>
        <span className="watch-card-title">{v.claim}</span>
      </span>
      <Icon name="arrow" className="watch-card-arrow" />
    </Link>
  );
}

export function Sources({ children }: { children: ReactNode }) {
  return (
    <section className="lesson-sources" aria-labelledby="further-reading">
      <h2 id="further-reading">Further reading</h2>
      {children}
    </section>
  );
}
