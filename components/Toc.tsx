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
  return (
    <nav aria-label="On this page" className="text-[13px]">
      <p className="label mb-3">on this page</p>
      <ol className="flex flex-col border-l border-line">
        {items.map((it) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              aria-current={active === it.id ? "location" : undefined}
              className="-ml-px block border-l-2 border-transparent py-1.5 pl-3.5 leading-snug text-muted no-underline transition-colors hover:text-ink aria-[current]:border-red aria-[current]:text-ink"
            >
              {it.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
