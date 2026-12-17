"use client";

import Link from "next/link";
import type { ReactNode, RefObject } from "react";
import { Mark } from "@/components/Logo";
import { SITE } from "@/lib/site";
import type { ReaderData, ReaderLink } from "./types";

// The lesson's two bars, one at a time. At the top of the page the site's menu bar is in charge and the lesson's own
// controls sit on its first page (Bar): where you are, the lessons either side and Aa. Once you're reading, the site's
// bar steps back and Top takes its place: the mark, the lesson and the section you're in, and the same controls.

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

type Controls = {
  data: ReaderData;
  menu: boolean;
  panel: boolean;
  onMenu: () => void;
  onAa: (from: HTMLElement) => void;
};

function Menu({ menu, onMenu }: Pick<Controls, "menu" | "onMenu">) {
  return (
    <button type="button" className="rd-btn rd-menu" aria-label="Course contents" aria-controls="rd-toc" aria-expanded={menu} onClick={onMenu}>
      <Svg>
        <path d="M3 5h12M3 9h12M3 13h8" />
      </Svg>
    </button>
  );
}

function Tools({ data, panel, onAa, search }: Pick<Controls, "data" | "panel" | "onAa"> & { search?: boolean }) {
  return (
    <span className="rd-tools">
      <Step to={data.prev} label="Previous lesson" cls="rd-prev" d="M11 5 7 9l4 4" />
      <Step to={data.next} label="Next lesson" cls="rd-next" d="m7 5 4 4-4 4" />
      <span className="rd-sep" aria-hidden="true" />
      <button
        type="button"
        className="rd-btn rd-aa"
        aria-label="Reading settings"
        aria-haspopup="dialog"
        aria-expanded={panel}
        aria-controls="rd-panel"
        onClick={(e) => onAa(e.currentTarget)}
      >
        Aa
      </button>
      {search ? (
        <button type="button" className="rd-btn rd-search" aria-label="Search the library" onClick={() => dispatchEvent(new Event("cte:search"))}>
          <Svg>
            <circle cx="8" cy="8" r="5" />
            <path d="m12 12 3.5 3.5" />
          </Svg>
        </button>
      ) : null}
    </span>
  );
}

/** On the lesson's first page: where you are, and the controls. */
export default function Bar(p: Controls) {
  return (
    <div className="rd-bar">
      <Menu menu={p.menu} onMenu={p.onMenu} />
      <nav aria-label="Where you are" className="rd-crumb">
        <Link href="/learn" className="far">
          Courses
        </Link>
        <i className="far" aria-hidden="true">
          /
        </i>
        <Link href={p.data.course.href}>{p.data.course.title}</Link>
        <i aria-hidden="true">/</i>
        <span>{p.data.group}</span>
      </nav>
      <Tools data={p.data} panel={p.panel} onAa={p.onAa} />
    </div>
  );
}

/** Once you're reading: the menu bar's place, taken by the lesson. Hidden from everyone until then. */
export function Top(p: Controls & { shown: boolean; section: string; barRef?: RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={p.barRef} className="rd-top" data-on={p.shown} inert={!p.shown}>
      <div className="rd-top-in">
        <span className="rd-top-l">
          <Menu menu={p.menu} onMenu={p.onMenu} />
          <Link href="/" className="group rd-home" aria-label={`${SITE.name}, home`}>
            <Mark className="h-[22px] w-auto" />
          </Link>
        </span>
        <p className="rd-top-c">
          <span className="t">{p.data.title}</span>
          {p.section ? <span className="s">{p.section}</span> : null}
        </p>
        <span className="rd-top-r">
          <Tools data={p.data} panel={p.panel} onAa={p.onAa} search />
        </span>
      </div>
    </div>
  );
}
