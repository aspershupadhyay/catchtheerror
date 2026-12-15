"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "@/components/Icon";

// A click-to-load YouTube player. Until you press play, nothing is loaded from Google: no iframe, no cookies, no
// tracking, and a page that's ~1 MB lighter. Then it swaps in the privacy-enhanced (youtube-nocookie) player.
export default function Player({ id, title, poster, href }: { id: string; title: string; poster: string; href: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="player">
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" className="player-poster" onClick={() => setOn(true)}>
          <Image src={poster} alt="" width={540} height={960} priority sizes="(max-width: 900px) 80vw, 420px" />
          <span className="player-play" aria-hidden="true">
            <Icon name="play" size={30} />
          </span>
          <span className="sr-only">Play video: {title}</span>
        </button>
      )}
      <p className="player-note mono">
        {on ? "playing from youtube-nocookie.com" : "nothing loads from YouTube until you press play"} ·{" "}
        <a href={href} target="_blank" rel="noopener noreferrer">
          open on YouTube <Icon name="external" size={13} />
        </a>
      </p>
    </div>
  );
}
