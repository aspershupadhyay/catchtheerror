"use client";

import { useEffect, useState } from "react";

// "On this page": built from the article's own h2s, highlighting the one you're reading. Without JS the article
// still has anchor links on every heading.
export default function Toc({ target }: { target: string }) {
  const [items, setItems] = useState<{ id: string; text: string }[]>([]);
  const [active, setActive] = useState("");

  useEffect(() => {
    const root = document.querySelector(target);
    if (!root) return;
    const hs = Array.from(root.querySelectorAll<HTMLHeadingElement>("h2[id]"));
    setItems(hs.map((h) => ({ id: h.id, text: h.textContent ?? "" })));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    hs.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [target]);

  if (!items.length) return null;
  const at = items.findIndex((it) => it.id === active);
  // a rail like the course's: lit in the course's colour down to the section you're reading (needs the tone on a parent)
  return (
    <nav aria-label="On this page" className="text-code">
      <p className="mb-3 font-mono text-2xs uppercase tracking-[0.08em] text-muted">On this page</p>
      <ol>
        {items.map((it, i) => (
          <li key={it.id} className="relative pl-5">
            <span aria-hidden="true" className={`absolute left-1 top-0 w-0.5 ${i < at ? "bottom-0 bg-tone-vivid" : i === at ? "h-[15px] bg-tone-vivid" : "bottom-0 bg-line-2"}`} />
            {i === at ? <span aria-hidden="true" className="absolute left-1 top-[15px] bottom-0 w-0.5 bg-line-2" /> : null}
            {i === at ? <span aria-hidden="true" className="absolute left-0 top-2.5 size-2.5 rotate-[14deg] rounded-[2.5px] bg-tone-vivid" /> : null}
            <a
              href={`#${it.id}`}
              aria-current={i === at ? "location" : undefined}
              className="block py-1.5 leading-snug text-muted no-underline transition-colors hover:text-ink aria-[current]:font-medium aria-[current]:text-tone-ink"
            >
              {it.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
