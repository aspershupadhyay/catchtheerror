import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { thumb, videoBySlug } from "@/lib/videos";

// The lesson toolkit. Every lesson is built around a mistake, so <Mistake> is the star: the wrong belief, struck
// through in red pen, and what's actually true underneath it.

const body = "mt-2.5 text-[0.94em] leading-relaxed text-ink-2 [&>*+*]:mt-3";

export function Mistake({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="callout relative rounded-md border-[1.5px] border-dashed border-red/45 bg-red-wash/60 px-5 py-4.5 sm:px-6" aria-label="Common error">
      <p className="label inline-flex items-center gap-1.5 text-pen!">
        <Icon name="cross" size={13} /> common error
      </p>
      <p className="mt-2 font-serif text-[1.18em] leading-snug text-ink">
        <s className="decoration-red decoration-2">{title}</s>
      </p>
      <div className={body}>{children}</div>
    </aside>
  );
}

export function Fix({ title = "Do this instead", children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="callout rounded-md bg-green-wash/70 px-5 py-4.5 ring-1 ring-green/20 sm:px-6" aria-label={title}>
      <p className="label inline-flex items-center gap-1.5 text-green!">
        <Icon name="check" size={13} /> {title}
      </p>
      <div className={body}>{children}</div>
    </aside>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <aside className="callout rounded-md bg-sheet px-5 py-4.5 shadow-paper ring-1 ring-line sm:px-6" aria-label="Note">
      <p className="label">note</p>
      <div className={body}>{children}</div>
    </aside>
  );
}

// A line to keep, run through the highlighter.
export function Key({ children }: { children: ReactNode }) {
  return (
    <p className="key font-serif text-[1.22em] leading-[1.45] text-ink">
      <mark className="hl">{children}</mark>
    </p>
  );
}

export function Figure({ caption, children }: { caption?: ReactNode; children: ReactNode }) {
  return (
    <figure className="figure">
      <div className="grid-paper overflow-x-auto rounded-md bg-sheet p-5 ring-1 ring-line">{children}</div>
      {caption ? (
        <figcaption className="mt-2.5 text-sm text-muted">
          <span className="label mr-1.5 text-ink!">fig.</span> {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

// A card that points at one of our videos.
export function Watch({ slug, note }: { slug: string; note?: string }) {
  const v = videoBySlug(slug);
  if (!v) return null;
  return (
    <Link
      href={`/watch/${v.slug}`}
      className="watch-card group flex items-center gap-4 rounded-md bg-sheet p-2.5 pr-5 no-underline shadow-paper ring-1 ring-line transition-shadow hover:shadow-lift"
    >
      <Image src={thumb(v)} alt="" width={90} height={160} className="h-[88px] w-[56px] flex-none rounded-[7px] object-cover" />
      <span className="min-w-0 flex-1">
        <span className="label block text-pen!">▶ {note ?? "watch the catch"}</span>
        <span className="mt-1 block text-[15px] font-[580] leading-snug tracking-tight text-ink">{v.claim}</span>
      </span>
      <Icon name="arrow" className="text-muted transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

export function Sources({ children }: { children: ReactNode }) {
  return (
    <section
      className="mt-16! border-t border-line pt-8 text-[0.92em] [&_li]:break-words [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:pl-5"
      aria-labelledby="further-reading"
    >
      <h2 id="further-reading" className="label mt-0! font-mono! text-2xs! tracking-label!">
        Further reading
      </h2>
      {children}
    </section>
  );
}
