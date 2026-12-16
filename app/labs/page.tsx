import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import { tone } from "@/components/Tiles";
import { lessonBySlug } from "@/lib/courses";
import { LABS } from "@/lib/labs";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute } from "@/lib/site";

export const metadata: Metadata = {
  title: "Labs: interactive tools for learning tech",
  description:
    "Small interactive tools that make an idea visible: agent reliability, token costs, benchmark noise and URL anatomy. Free, in your browser, nothing sent anywhere.",
  alternates: { canonical: "/labs" },
};

export default function Labs() {
  return (
    <>
      <section className="wrap pb-14 pt-12 md:pt-20">
        <p className="label inline-flex items-center gap-2">
          <Icon name="flask" size={14} /> labs · runs in your browser
        </p>
        <h1 className="head mt-8 max-w-[16ch] text-hero">Feel the number before you learn it.</h1>
        <p className="mt-8 max-w-[54ch] text-lede text-ink-2">
          Each lab is one idea you can push around: change an input, watch the result move. They&apos;re the same tools that sit inside the lessons,
          on their own page so you can come back to them. Nothing you type leaves this page.
        </p>
      </section>

      <section className="wrap" aria-label="Labs">
        <ul className="grid gap-4 md:grid-cols-2">
          {LABS.map((l, i) => {
            const lesson = lessonBySlug(l.lesson);
            return (
              <li key={l.slug}>
                <Link
                  href={`/labs/${l.slug}`}
                  className="tone-field group flex h-full min-h-[300px] flex-col rounded-xl p-7 no-underline transition-transform duration-300 hover:-translate-y-1 sm:p-9"
                  style={tone(l.tone)}
                >
                  <span className="flex items-center justify-between font-mono text-2xs uppercase tracking-label opacity-70">
                    <span>lab {String(i + 1).padStart(2, "0")}</span>
                    <span>{l.area}</span>
                  </span>
                  <span className="mt-10 font-[480] tracking-snug text-[clamp(24px,20px+1vw,32px)] leading-[1.15]">&ldquo;{l.ask}&rdquo;</span>
                  <span className="mt-auto flex items-end justify-between gap-4 pt-8">
                    <span>
                      <span className="block text-xl font-semibold tracking-tight">{l.title}</span>
                      {lesson ? <span className="mt-1 block text-sm opacity-75">From the lesson: {lesson.short}</span> : null}
                    </span>
                    <span className="grid size-11 flex-none place-items-center rounded-full bg-paper-ink text-paper transition-transform group-hover:translate-x-1">
                      <Icon name="arrow" size={18} />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <JsonLd
        data={graph(
          {
            "@type": "ItemList",
            name: "Labs",
            itemListElement: LABS.map((l, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(`/labs/${l.slug}`), name: l.title })),
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Labs", path: "/labs" },
          ]),
        )}
      />
    </>
  );
}
