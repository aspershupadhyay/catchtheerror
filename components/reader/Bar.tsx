"use client";

import Link from "@/components/SmartLink";
import type { ReactNode } from "react";
import { Mark } from "@/components/Logo";
import { SITE } from "@/lib/site";
import type { ReaderData } from "./types";

// The lesson's two bars, one at a time. At the top of the page the site's menu bar is in charge and the lesson's own
// bar sits on its first page (Bar): the contents (under 1024px), the arrows that step between the lesson's sections,
// where you are (the course / the part) and the settings behind the gear (reading mode, sound, text size). Once you're
// reading, the site's bar steps back and Top takes its place: the mark, the lesson, and the same controls.

const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 18 18" aria-hidden="true">
    {children}
  </svg>
);

export type Controls = {
  data: ReaderData;
  menu: boolean;
  tools: boolean;
  read: boolean;
  big: boolean;
  mute: boolean;
  canPrev: boolean;
  canNext: boolean;
  onMenu: () => void;
  onStep: (by: -1 | 1) => void;
  onGear: () => void;
  onRead: () => void;
  onSound: () => void;
  onSize: () => void;
};

function Menu({ menu, onMenu }: Pick<Controls, "menu" | "onMenu">) {
  return (
    <button type="button" className="rd-btn rd-menu" aria-label="Course contents" data-tip="Lessons" aria-controls="rd-toc" aria-expanded={menu} onClick={onMenu}>
      <Svg>
        <rect x="2.5" y="3.5" width="13" height="11" rx="1.5" />
        <path d="M7 3.5v11" />
      </Svg>
    </button>
  );
}

function Arrows(p: Pick<Controls, "canPrev" | "canNext" | "onStep">) {
  return (
    <>
      <button type="button" className="rd-btn rd-prev" aria-label="Previous section" data-tip="Previous section" disabled={!p.canPrev} onClick={() => p.onStep(-1)}>
        <Svg>
          <path d="M11 5 7 9l4 4" />
        </Svg>
      </button>
      <button type="button" className="rd-btn rd-next" aria-label="Next section" data-tip="Next section" disabled={!p.canNext} onClick={() => p.onStep(1)}>
        <Svg>
          <path d="m7 5 4 4-4 4" />
        </Svg>
      </button>
    </>
  );
}

function Gear(p: Pick<Controls, "tools" | "read" | "big" | "mute" | "onGear" | "onRead" | "onSound" | "onSize">) {
  const readTip = p.read ? "Exit reading mode" : "Enter reading mode";
  const soundTip = p.mute ? "Turn sounds on" : "Mute sounds";
  const sizeTip = p.big ? "Reset text size" : "Larger text";
  const gearTip = p.tools ? "Close settings" : "Settings";
  return (
    <>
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
            <path className="on" d="M11.5 6.5q2 2.5 0 5M13.5 4.5q4 4.5 0 9" />
            <path className="off" d="m12 7 4 4m0-4-4 4" />
          </Svg>
        </button>
        <button type="button" className="rd-btn rd-size" aria-pressed={p.big} aria-label={sizeTip} data-tip={sizeTip} onClick={p.onSize}>
          Ab
        </button>
      </span>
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
    </>
  );
}

/** On the lesson's first page: the contents, the section arrows, where you are and the settings. */
export default function Bar(p: Controls) {
  return (
    <div className="rd-bar">
      <Menu menu={p.menu} onMenu={p.onMenu} />
      <Arrows {...p} />
      <nav aria-label="Where you are" className="rd-crumb">
        <Link href={p.data.course.href}>{p.data.course.title}</Link>
        <i aria-hidden="true">/</i>
        <span>{p.data.group}</span>
      </nav>
      <Gear {...p} />
    </div>
  );
}

/** Once you're reading: the menu bar's place, taken by the lesson. Hidden from everyone until then. */
export function Top(p: Controls & { shown: boolean }) {
  return (
    <div className="rd-top" data-on={p.shown} inert={!p.shown}>
      <div className="rd-top-in">
        <span className="rd-top-l">
          <Menu menu={p.menu} onMenu={p.onMenu} />
          <Link href="/" className="group rd-home" aria-label={`${SITE.name}, home`}>
            <Mark className="h-[22px] w-auto" />
          </Link>
        </span>
        <p className="rd-top-c">{p.data.title}</p>
        <span className="rd-top-r">
          <Arrows {...p} />
          <Gear {...p} />
          <button type="button" className="rd-btn rd-search" aria-label="Search the library" data-tip="Search" onClick={() => dispatchEvent(new Event("cte:search"))}>
            <Svg>
              <circle cx="8" cy="8" r="5" />
              <path d="m12 12 3.5 3.5" />
            </Svg>
          </button>
        </span>
      </div>
    </div>
  );
}
