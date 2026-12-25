"use client";

import Link from "@/components/SmartLink";
import type { ReactNode } from "react";
import { Mark } from "@/components/Logo";
import ThemeSwitch from "@/components/ThemeSwitch";
import { SITE } from "@/lib/site";
import type { ReaderData } from "./types";

// The lesson's two bars. Top runs along the top of the sheet: the lessons before and after, where you are, and the settings behind
// the gear (reading mode, sound, text size, light or dark, search). On a wide window it's always there. On a smaller one it comes when
// the title has scrolled away, and until then Bar, over the title, has the contents and the settings.

const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 18 18" aria-hidden="true">
    {children}
  </svg>
);

export type Controls = {
  data: ReaderData;
  /** what a page adds beside the gear: a paper's notes and save */
  extra?: ReactNode;
  menu: boolean;
  tools: boolean;
  read: boolean;
  big: boolean;
  mute: boolean;
  onMenu: () => void;
  onGear: () => void;
  onRead: () => void;
  onSound: () => void;
  onSize: () => void;
};

function Menu({ data, menu, onMenu }: Pick<Controls, "data" | "menu" | "onMenu">) {
  return (
    <button type="button" className="rd-btn rd-menu" aria-label={data.paper ? "Other papers" : "Course contents"} data-tip={data.paper ? "Papers" : "Lessons"} aria-controls="rd-toc" aria-expanded={menu} onClick={onMenu}>
      <Svg>
        <rect x="2.5" y="3.5" width="13" height="11" rx="1.5" />
        <path d="M7 3.5v11" />
      </Svg>
    </button>
  );
}

/** to the lesson before this one, and the one after it */
function Arrows({ prev, next, paper }: Pick<ReaderData, "prev" | "next" | "paper">) {
  const what = paper ? "paper" : "lesson";
  return (
    <span className="rd-arrows">
      {([["prev", `Previous ${what}`, prev, "M11 5 7 9l4 4"], ["next", `Next ${what}`, next, "m7 5 4 4-4 4"]] as const).map(([k, name, to, d]) =>
        to ? (
          // a paper is loaded whole, so that it may ask arXiv (scripts/csp.mjs)
          <Link key={k} href={to.href} data-load={paper ? "" : undefined} className={`rd-btn rd-${k}`} aria-label={`${name}: ${to.title}`} data-tip={to.title}>
            <Svg>
              <path d={d} />
            </Svg>
          </Link>
        ) : (
          <span key={k} className={`rd-btn rd-${k}`} aria-hidden="true">
            <Svg>
              <path d={d} />
            </Svg>
          </span>
        ),
      )}
    </span>
  );
}

function Gear(p: Pick<Controls, "tools" | "read" | "big" | "mute" | "onGear" | "onRead" | "onSound" | "onSize">) {
  const readTip = p.read ? "Exit reading mode" : "Enter reading mode";
  const soundTip = p.mute ? "Turn sounds on" : "Mute sounds";
  const sizeTip = p.big ? "Reset text size" : "Larger text";
  const gearTip = p.tools ? "Close settings" : "Settings";
  const glass = (
    <button type="button" className="rd-btn rd-glass" aria-pressed={p.read} aria-label={readTip} data-tip={readTip} onClick={p.onRead}>
      <Svg>
        <path className="lens" d="M1 6h6v5H1zM11 6h6v5h-6z" />
        <path d="M1 6h6v5H1zM11 6h6v5h-6zM7 7.5h4" />
      </Svg>
    </button>
  );
  return (
    <>
      {/* reading mode can be left with one press, whether or not the settings are open */}
      {p.read && !p.tools ? glass : null}
      <span className="rd-tools" hidden={!p.tools}>
        {glass}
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
        <ThemeSwitch />
        <button type="button" className="rd-btn rd-search" aria-label="Search the library" data-tip="Search" onClick={() => dispatchEvent(new Event("cte:search"))}>
          <Svg>
            <circle cx="8" cy="8" r="5" />
            <path d="m12 12 3.5 3.5" />
          </Svg>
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

/** Over the title: the contents and the settings. */
export default function Bar(p: Controls) {
  return (
    <div className="rd-bar">
      <Menu data={p.data} menu={p.menu} onMenu={p.onMenu} />
      {p.extra}
      <Gear {...p} />
    </div>
  );
}

/** Once you're reading. Hidden from everyone until then. */
export function Top(p: Controls & { shown: boolean }) {
  return (
    <div className="rd-top" data-on={p.shown} inert={!p.shown}>
      <div className="rd-top-in">
        <span className="rd-top-l">
          <Menu data={p.data} menu={p.menu} onMenu={p.onMenu} />
          <Link href="/" className="group rd-home" aria-label={`${SITE.name}, home`}>
            <Mark className="h-[22px] w-auto" />
          </Link>
          <Arrows {...p.data} />
        </span>
        <p className="rd-top-c">
          <Link href={p.data.part.href}>{p.data.part.title}</Link> <span aria-hidden="true">/</span> <b>{p.data.title}</b>
        </p>
        <span className="rd-top-r">
          {p.extra}
          <Gear {...p} />
        </span>
      </div>
    </div>
  );
}
