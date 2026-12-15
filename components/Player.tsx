"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "@/components/Icon";

// A click-to-load YouTube player. Until you press play, nothing is loaded from Google: no iframe, no cookies, no
// tracking, and a page that's ~1 MB lighter. Then it swaps in the privacy-enhanced (youtube-nocookie) player.
export default function Player({ id, title, poster, href }: { id: string; title: string; poster: string; href: string }) {
  const [on, setOn] = useState(false);
  return (
    <div>
      {on ? (
        <iframe
          className="aspect-[9/16] w-full rounded-md bg-night"
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" className="group relative block aspect-[9/16] w-full overflow-hidden rounded-md bg-night" onClick={() => setOn(true)}>
          <Image src={poster} alt="" width={540} height={960} priority sizes="(max-width: 900px) 80vw, 420px" className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]" />
          <span className="absolute inset-0 grid place-items-center bg-linear-to-t from-night/50 via-transparent to-transparent" aria-hidden="true">
            <span className="grid size-16 place-items-center rounded-full bg-paper/95 pl-1 text-paper-ink shadow-float transition-transform duration-300 ease-spring group-hover:scale-110">
              <Icon name="play" size={26} />
            </span>
          </span>
          <span className="sr-only">Play video: {title}</span>
        </button>
      )}
      <p className="mt-2.5 text-center font-mono text-[10.5px] leading-relaxed text-muted">
        {on ? "playing from youtube-nocookie.com" : "nothing loads from YouTube until you press play"} ·{" "}
        <a href={href} target="_blank" rel="noopener noreferrer" className="link text-ink-2">
          open on YouTube <Icon name="external" size={13} />
        </a>
      </p>
    </div>
  );
}
