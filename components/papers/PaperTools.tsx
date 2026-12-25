"use client";

import { useEffect, useRef, useState } from "react";
import copy from "@/content/words.json";
import { allMine, isMine, keptHref, read, write } from "@/lib/paper-store";
import { arxivId, readHref } from "@/lib/papers";

const WORDS = copy.papers;

/**
 * The search box, the topics, the sorting and the reader's own notebook. The cards are already on the page; this only hides, sorts and
 * marks them (by their data attributes), so the page is the same with or without it.
 */
export default function PaperTools({ topics }: { topics: readonly string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("");
  const [sort, setSort] = useState(0);
  const [open, setOpen] = useState(false);
  const [mine, setMine] = useState<ReturnType<typeof allMine>>([]);
  const [none, setNone] = useState(false);
  const id = arxivId(q);
  const page = () => root.current?.closest<HTMLElement>(".papers");

  // what this browser remembers, onto the cards
  useEffect(() => {
    const paint = () => {
      for (const li of page()?.querySelectorAll<HTMLElement>("[data-paper]") ?? []) {
        const kept = read(li.dataset.paper!);
        li.querySelector("[data-save]")?.setAttribute("aria-pressed", String(!!kept.saved));
        const progress = li.querySelector("[data-progress]");
        if (progress) progress.textContent = kept.where ?? "";
        li.toggleAttribute("data-mine", isMine(kept));
      }
      setMine(allMine());
    };
    const press = (e: Event) => {
      const button = (e.target as Element).closest<HTMLElement>("[data-save]");
      if (!button) return;
      const paper = button.dataset.save!;
      const title = button.closest("li")?.querySelector("h3, h4")?.textContent ?? paper;
      write(paper, { saved: !read(paper).saved, title });
      paint();
    };
    const el = page();
    paint();
    el?.addEventListener("click", press);
    addEventListener("storage", paint);
    addEventListener("pageshow", paint);
    return () => {
      el?.removeEventListener("click", press);
      removeEventListener("storage", paint);
      removeEventListener("pageshow", paint);
    };
  }, []);

  useEffect(() => {
    const words = (id ? "" : q).toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const list of page()?.querySelectorAll<HTMLElement>("[data-list]") ?? []) {
      let left = 0;
      for (const li of list.querySelectorAll<HTMLElement>(":scope > li")) {
        const paper = li.dataset.paper !== undefined;
        const show = paper ? words.every((w) => li.dataset.find!.includes(w)) && (!topic || li.dataset.topic === topic) : !words.length && !topic;
        li.hidden = !show;
        if (show && paper) left++;
      }
      const section = list.closest("section");
      if (section) section.hidden = left === 0 && (words.length > 0 || !!topic);
      shown += left;
    }
    // a heading over several lists goes when they've all gone
    for (const s of page()?.querySelectorAll<HTMLElement>("section[data-groups]") ?? []) s.hidden = !s.querySelector("section:not([hidden])");
    setNone(words.length > 0 && shown === 0);
  }, [q, id, topic]);

  useEffect(() => {
    const value = (li: HTMLElement) => (sort ? Number(li.dataset.votes) : Date.parse(li.dataset.date ?? ""));
    for (const list of page()?.querySelectorAll<HTMLElement>('[data-list="new"]') ?? []) {
      for (const li of [...list.querySelectorAll<HTMLElement>(":scope > li")].sort((a, b) => value(b) - value(a))) list.append(li);
    }
  }, [sort]);

  return (
    <div ref={root} className="ptools">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (id) location.assign(readHref(id));
        }}
      >
        <label htmlFor="find">{WORDS.find}</label>
        <input id="find" className="field" type="search" autoComplete="off" spellCheck={false} value={q} onChange={(e) => setQ(e.target.value)} />
        {id ? (
          <a className="go" href={readHref(id)} data-load="">
            {WORDS.open.replace("{id}", id)}
          </a>
        ) : null}
      </form>
      <button type="button" className="quiet ptools-mine" aria-expanded={open} onClick={() => setOpen(!open)}>
        {WORDS.mine}
        {mine.length ? ` (${mine.length})` : ""}
      </button>
      {open ? (
        <div className="pmine">
          {mine.length ? (
            <ul>
              {mine.map((p) => (
                <li key={p.id}>
                  <a href={keptHref(p.id)} data-load="">
                    {p.title || p.id}
                  </a>
                  <span>
                    {[p.marks?.length ? `${p.marks.length} ${p.marks.length === 1 ? "mark" : "marks"}` : "", p.where ?? ""].filter(Boolean).join(" · ")}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>{WORDS.noneMine}</p>
          )}
        </div>
      ) : null}
      {none ? <p className="ptools-none">{WORDS.none}</p> : null}
      <div className="pfilters">
        <div role="group" aria-label="Topic">
          {["", ...topics].map((t) => (
            <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)}>
              {t || "All"}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Order">
          {WORDS.sorts.map((s, i) => (
            <button key={s} type="button" aria-pressed={sort === i} onClick={() => setSort(i)}>
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
