import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { Icon } from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import LearnFile from "@/components/LearnFile";
import { EMAIL } from "@/components/Legal";
import { tone } from "@/components/Tiles";
import { COURSES } from "@/lib/courses";
import { breadcrumbs, graph } from "@/lib/seo";
import { absolute, CHANNELS, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About: how we teach",
  description:
    "Catch the Error is a free library for learning how technology works. Who it's for, the rules every lesson has to pass, and how we correct mistakes.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <>
      <section className="wrap pb-16 pt-12 md:pt-20">
        <p className="label">about</p>
        <h1 className="head mt-8 max-w-[20ch] text-h1">Understanding is a click you can hear.</h1>
        <p className="mt-8 max-w-[56ch] text-lede text-ink-2">
          You read something three times and it doesn&apos;t land. Then one sentence, one diagram or one slider later, it does. We build lessons
          around that moment, and we try to get you there faster.
        </p>
      </section>

      <section className="wrap" aria-label="What we are">
        <div className="grid gap-10 rounded-xl bg-sheet p-6 shadow-paper ring-1 ring-line sm:p-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
          <div className="flex flex-col gap-5 font-normal tracking-snug text-lg leading-[1.65] text-ink-2">
            <p>
              <strong className="font-sans text-[0.92em] text-ink">Catch the Error</strong> is a small tech media house. On YouTube and Instagram we
              make short videos about AI and software. Here, we keep the part that lasts: a free library of courses and a glossary on how the
              technology actually works.
            </p>
            <p>
              Every lesson answers one question. It names the belief most people arrive with, explains what&apos;s really going on in plain words,
              gives you something to try, and lists where every number came from.
            </p>
            <p>
              It&apos;s for anyone who uses this technology and wants to understand it: people starting out, people who work next to engineers, and
              engineers filling in the parts they skipped.
            </p>
          </div>
          <div className="lg:border-l lg:border-line lg:pl-10">
            <p className="label">the shelves</p>
            <ul className="mt-4 flex flex-col gap-2">
              {COURSES.map((c) => (
                <li key={c.slug}>
                  <Link href={c.href} className="tone-field flex items-center justify-between rounded-md px-4 py-3 no-underline" style={tone(c.tone)}>
                    <span className="font-medium">{c.title}</span>
                    <span className="font-mono text-2xs uppercase tracking-label opacity-70">{c.lessons.length} {c.lessons.length === 1 ? "lesson" : "lessons"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="how" className="wrap mt-section grid gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]" aria-labelledby="how-h">
        <div className="lg:sticky lg:top-[calc(var(--spacing-header)+40px)] lg:self-start">
          <p className="label">how we teach</p>
          <h2 id="how-h" className="head mt-4 text-display">
            Eight rules, kept in one file.
          </h2>
          <p className="mt-5 max-w-[40ch] text-ink-2">
            Every lesson is checked against these before it goes up. If you find one that breaks a rule, that&apos;s a bug: please report it.
          </p>
        </div>
        <LearnFile full />
      </section>

      <section id="corrections" className="wrap mt-section" aria-labelledby="corr-h">
        <div className="grid gap-10 rounded-xl bg-night p-7 text-chalk sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <p className="font-mono text-2xs uppercase tracking-label text-chalk/55">corrections</p>
            <h2 id="corr-h" className="head mt-4 text-display">
              Found a mistake? Good.
            </h2>
          </div>
          <div className="flex flex-col gap-4 text-chalk/80">
            <p>
              We&apos;d rather be corrected than be wrong for longer. When a lesson has an error, we fix it, change the date at the top, and say what
              changed in the lesson itself.
            </p>
            <p>Tell us which lesson, what&apos;s wrong, and a source if you have one.</p>
            <div className="mt-2 flex flex-wrap gap-3">
              <a href={`mailto:${EMAIL}?subject=Correction`} className="btn bg-chalk text-night shadow-key hover:bg-white">
                <Icon name="mail" size={17} /> {EMAIL}
              </a>
              <a href={SITE.instagram.href} className="btn text-chalk ring-1 ring-white/20 hover:ring-white/50" target="_blank" rel="noopener noreferrer">
                <Icon name="instagram" size={17} /> DM on Instagram
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap mt-section" aria-labelledby="find-h">
        <h2 id="find-h" className="label">
          find us
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {CHANNELS.map((c) => (
            <li key={c.name}>
              <a
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 rounded-lg bg-sheet p-5 no-underline shadow-paper ring-1 ring-line hover:shadow-lift"
              >
                <Icon name={c.name === "YouTube" ? "youtube" : "instagram"} size={26} className="text-ink" />
                <span className="flex-1">
                  <span className="block font-medium text-ink">{c.name}</span>
                  <span className="font-mono text-xs text-muted">{c.handle}</span>
                </span>
                <Icon name="external" size={16} className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <JsonLd
        data={graph(
          { "@type": "AboutPage", "@id": absolute("/about#page"), url: absolute("/about"), name: "About Catch the Error", about: { "@id": absolute("/#org") } },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        )}
      />
    </>
  );
}
