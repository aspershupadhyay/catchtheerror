import type { Metadata } from "next";
import Core from "@/components/dig/Core";
import { PLAY_LINKS, PLAY_SLUGS } from "@/components/dig/links";
import { Bottom } from "@/components/dig/Rock";
import Stage from "@/components/dig/Stage";
import Link from "@/components/SmartLink";
import copy from "@/content/dig.json";
import { fill } from "@/lib/dig/words";
import { mainPlan, wayDown } from "@/lib/plan";
import { SITE } from "@/lib/site";

// The home page: your name goes into a very bad AI, and the whole course is the way down from there. The game's words
// are in content/game.json, the rest in content/dig.json, and the layers come from the course's plan.

export const metadata: Metadata = {
  title: { absolute: `${copy.home.meta} · ${SITE.name}` },
  description: SITE.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const plan = mainPlan();
  const layers = wayDown(plan).map((l, i) => {
    const play = l.lessons[0].play && !i;
    return { id: l.id, title: l.title, blurb: l.blurb, says: l.says, dino: l.dino, rock: l.rock, lessons: l.lessons.map((x) => x.slug), play: !!play, href: play ? l.lessons[0].href! : `${plan.href}#${l.id}` };
  });
  return (
    <>
      <Stage scene="home" links={PLAY_LINKS} lessons={PLAY_SLUGS} />
      <div className="after-stage">
        <section className="lead">
          <h2 className="band-h">{copy.home.title}</h2>
          <p>{copy.home.lead}</p>
        </section>
        <Core layers={layers} />
        <Bottom>
          <p>{fill(copy.home.bottom, { total: plan.total, ready: plan.ready })}</p>
          <Link className="go" href={plan.href}>
            {copy.home.whole}
          </Link>
        </Bottom>
      </div>
    </>
  );
}
