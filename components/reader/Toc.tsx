"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { play } from "./sound";
import type { ReaderData } from "./types";

// The contents down the left: the course's parts, numbered, with their lessons. Hovering a lesson brings up its
// preview card, one cover per lesson; the other entries blur behind it. Under 1280px it is a drawer.
export default function Toc({ data, onPeek, onClose }: { data: ReaderData; onPeek: (on: boolean) => void; onClose: () => void }) {
  const card = useRef<HTMLDivElement>(null);
  const covers = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const box = card.current;
    const store = covers.current;
    const list = nav.current;
    if (!box || !store || !list) return;
    const can = matchMedia("(min-width:640px) and (hover:hover)");
    let timer = 0;
    let live: HTMLAnchorElement | null = null;
    const off = () => {
      const was = box.classList.contains("on");
      box.classList.remove("on");
      return was;
    };
    const links = [...list.querySelectorAll<HTMLAnchorElement>("ul a[data-slug]")];
    const undo: (() => void)[] = [];
    for (const l of links) {
      const enter = () => {
        if (!can.matches) return;
        clearTimeout(timer);
        live = l;
        list.querySelectorAll(".hot").forEach((x) => x.classList.remove("hot"));
        l.classList.add("hot");
        onPeek(true);
        const on = () => {
          const cover = store.querySelector(`[data-cover="${l.dataset.slug}"]`);
          if (!cover) return;
          const r = l.getBoundingClientRect();
          box.replaceChildren(cover.cloneNode(true));
          box.style.left = `${Math.min(innerWidth - 312, r.right + 16)}px`;
          box.style.top = `${Math.max(12, Math.min(innerHeight - 172, r.top + r.height / 2 - 76))}px`;
          void box.offsetWidth;
          box.classList.add("on");
        };
        // the old card leaves before the next one arrives
        if (off() || timer)
          timer = window.setTimeout(() => {
            timer = 0;
            on();
          }, 135);
        else on();
      };
      const leave = () => {
        clearTimeout(timer);
        timer = 0;
        live = null;
        if (off())
          timer = window.setTimeout(() => {
            timer = 0;
          }, 135);
        setTimeout(() => {
          if (!live) {
            onPeek(false);
            l.classList.remove("hot");
          }
        }, 20);
      };
      const click = () => {
        clearTimeout(timer);
        timer = 0;
        off();
      };
      l.addEventListener("mouseenter", enter);
      l.addEventListener("mouseleave", leave);
      l.addEventListener("click", click);
      undo.push(() => {
        l.removeEventListener("mouseenter", enter);
        l.removeEventListener("mouseleave", leave);
        l.removeEventListener("click", click);
      });
    }
    return () => {
      clearTimeout(timer);
      undo.forEach((u) => u());
    };
  }, [onPeek]);

  const pick = (e: React.MouseEvent) => {
    if (!(e.target as Element).closest("a")) return;
    play("click");
    onClose();
  };

  return (
    <>
      <nav ref={nav} id="rd-toc" className="rd-toc" aria-label="Lessons" onClick={pick}>
        <Link className="name" href={data.nameHref}>
          {data.name}
        </Link>
        <ol>
          {data.groups.map((g) => (
            <li key={g.title}>
              <span>{g.title}</span>
              <ul>
                {g.entries.map((e) => (
                  <li key={e.slug}>
                    <Link href={e.href} data-slug={e.slug} aria-current={e.slug === data.current ? "page" : undefined}>
                      {e.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </nav>
      <div ref={card} className="rd-card" aria-hidden="true" />
      {/* every lesson's cover, made once and copied into the card on hover */}
      <div ref={covers} hidden>
        {data.groups.flatMap((g) =>
          g.entries.map((e) => (
            <div key={e.slug} className="rd-cover" data-cover={e.slug}>
              <b>{e.title}</b>
              <div>
                {e.figure ? (
                  <>
                    <img className="ink-light" src={e.figure.light} alt="" width={372} height={210} loading="lazy" decoding="async" />
                    <img className="ink-dark" src={e.figure.dark} alt="" width={372} height={210} loading="lazy" decoding="async" />
                  </>
                ) : null}
              </div>
              <p>
                <span>{e.number}</span>
                <i>⌑ {data.name}</i>
              </p>
            </div>
          )),
        )}
      </div>
    </>
  );
}
