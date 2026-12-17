"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { ReaderLink } from "./types";

// The bar over the lesson: contents (under 1280px), previous and next lesson, where you are, the tools behind the
// gear (reading mode, sound, text size) and, on phones, the section list.
type Props = {
  group: string;
  title: string;
  prev: ReaderLink;
  next: ReaderLink;
  stuck: boolean;
  tools: boolean;
  read: boolean;
  big: boolean;
  onMenu: () => void;
  onSecs: () => void;
  onGear: () => void;
  onRead: () => void;
  onSound: () => void;
  onSize: () => void;
  mute: boolean;
};

const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 18 18" aria-hidden="true">
    {children}
  </svg>
);

function Step({ to, label, cls, d }: { to: ReaderLink; label: string; cls: string; d: string }) {
  const icon = (
    <Svg>
      <path d={d} />
    </Svg>
  );
  return to ? (
    <Link href={to.href} className={`rd-btn ${cls}`} aria-label={`${label}: ${to.title}`}>
      {icon}
    </Link>
  ) : (
    <button type="button" className={`rd-btn ${cls}`} disabled aria-label={label}>
      {icon}
    </button>
  );
}

export default function Bar(p: Props) {
  const readTip = p.read ? "Exit reading mode" : "Enter reading mode";
  const soundTip = p.mute ? "Turn sounds on" : "Mute sounds";
  const sizeTip = p.big ? "Reset text size" : "Larger text";
  const gearTip = p.tools ? "Close settings" : "Settings";
  return (
    <div className={`rd-bar${p.stuck ? " stuck" : ""}`}>
      <button type="button" className="rd-btn rd-menu" aria-label="Lessons" data-tip="Lessons" aria-controls="rd-toc" onClick={p.onMenu}>
        <Svg>
          <rect x="2.5" y="3.5" width="13" height="11" rx="1.5" />
          <path d="M7 3.5v11" />
        </Svg>
      </button>
      <Step to={p.prev} label="Previous lesson" cls="rd-prev" d="M11 5 7 9l4 4" />
      <Step to={p.next} label="Next lesson" cls="rd-next" d="m7 5 4 4-4 4" />
      <span className="rd-crumb">
        <i>{p.group} / </i>
        {p.title}
      </span>
      <span className="rd-tools" hidden={!p.tools}>
        <button type="button" className="rd-btn rd-glass" aria-pressed={p.read} aria-label={readTip} data-tip={readTip} onClick={p.onRead}>
          <Svg>
            <path className="lens" d="M1 6h6v5H1zM11 6h6v5h-6z" />
            <path d="M1 6h6v5H1zM11 6h6v5h-6zM7 7.5h4" />
          </Svg>
        </button>
        <button type="button" className="rd-btn rd-sound" aria-label={soundTip} data-tip={soundTip} onClick={p.onSound}>
          <Svg>
            <path d="M2 7v4h3l4 3V4L5 7z" fill="currentColor" />
            <path className="on" d="M11.5 6.5q2 2.5 0 5M13.5 4.5q4 4.500 0 9" />
            <path className="off" d="m12 7 4 4m0-4-4 4" />
          </Svg>
        </button>
        <button type="button" className="rd-btn rd-size" aria-pressed={p.big} aria-label={sizeTip} data-tip={sizeTip} onClick={p.onSize}>
          Ab
        </button>
      </span>
      <button type="button" className="rd-btn rd-secs" aria-label="Sections" data-tip="Sections" onClick={p.onSecs}>
        <Svg>
          <path d="M5 2.5h8M7 5.5h4M3 9h12M7 12.5h4M5 15.5h8" />
        </Svg>
      </button>
      <button type="button" className="rd-btn rd-gear" aria-expanded={p.tools} aria-label={gearTip} data-tip={gearTip} onClick={p.onGear}>
        <Svg>
          <path className="off" d="M2 6h8m4 0h2M2 12h2m4 0h8" />
          <g className="off">
            <circle cx="12" cy="6" r="2" />
            <circle cx="6" cy="12" r="2" />
          </g>
          <path className="on" d="m4 4 10 10M14 4 4 14" />
        </Svg>
      </button>
    </div>
  );
}
