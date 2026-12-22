"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { setDone } from "@/components/learn/progress";
import copy from "@/content/game.json";
import type { Game } from "@/lib/content-schema";
import { cap, fill } from "@/lib/dig/words";
import { NAME_MAX } from "@/lib/dig/who";
import type { GameLinks } from "./game";

// The first screen of each lesson you play. This is the markup and its first words, so the page says what it teaches
// before any code runs; components/dig/game.ts, loaded after, draws the country and plays the game inside it. The first
// lesson opens by asking for your name.

type Props = { scene: Game; /** the lesson's title: what this is about */ topic: string; links: GameLinks; lessons: Record<Game, string> };

export default function Stage({ scene, topic, links, lessons }: Props) {
  const root = useRef<HTMLElement>(null);
  const router = useRouter();
  const asks = scene === "letters";
  const first = asks
    ? { title: copy.home.title, text: fill(copy.home.text, { name: copy.example.name }) }
    : { title: copy[scene].title, text: scene === "order" ? copy.order.start : copy[scene].text };

  useEffect(() => {
    let stop = () => {};
    let gone = false;
    const html = document.documentElement;
    void import("./game").then(({ startGame }) => {
      if (gone || !root.current) return;
      stop = startGame(root.current, {
        scene,
        links,
        open: (href) => router.push(href),
        fixed: (game) => {
          setDone(lessons[game], true);
          html.dataset.fixed = "";
        },
      });
    });
    return () => {
      gone = true;
      stop();
      delete html.dataset.fixed;
      delete html.dataset.scene;
    };
  }, [scene, links, lessons, router]);

  return (
    <section ref={root} className="stage" data-scene={asks ? "home" : scene}>
      <canvas className="st-land" aria-hidden="true" />
      <div className="st-say">
        <h1>{topic}</h1>
        <div aria-live="polite">
          <h2 className="st-title" tabIndex={-1}>
            {first.title}
          </h2>
          <p className="st-text">{first.text}</p>
        </div>
      </div>
      {asks ? (
        <form className="ask" autoComplete="off">
          <input aria-label={copy.field} placeholder={copy.field} maxLength={NAME_MAX} autoCapitalize="words" spellCheck={false} enterKeyHint="go" />
          <button className="go">{copy.home.go}</button>
        </form>
      ) : null}
      <div className="st-act" />
      <div className="st-deck">
        <div className="st-name" role="img" aria-label={asks ? cap(copy.example.name) + copy.example.letters : copy.field} />
        <div className="st-blocks" hidden />
        <div className="st-mem" hidden>
          <div className="st-sees" aria-hidden="true" />
          <label htmlFor="st-back">{fill(copy.memory.back, { n: 1 })}</label>
          <input id="st-back" type="range" min={1} max={8} step={1} defaultValue={1} />
        </div>
      </div>
    </section>
  );
}
