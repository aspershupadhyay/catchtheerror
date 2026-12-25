import Once from "@/components/Once";
import Link from "@/components/SmartLink";
import copy from "@/content/words.json";
import { LESSONS } from "@/lib/courses";
import { keep } from "@/lib/once";
import { lessonPicture } from "@/lib/pictures/lesson";

const t = copy.home;
/** a lesson by its slug. One that isn't there stops the build: the home page never promises something nobody can open */
const lesson = (slug: string) => {
  const l = LESSONS.find((x) => x.slug === slug);
  if (!l) throw new Error(`home: there's no lesson "${slug}" (content/words.json, home)`);
  return l;
};

/** Things that people build here, each with its lesson's own drawing. Which ones they are is in content/words.json. */
export function Builds() {
  return (
    <section className="wrap band" aria-labelledby="builds-h">
      <h2 id="builds-h">{t.builds.title}</h2>
      <ul className="chapters plain">
        {t.builds.items.map((b) => {
          const l = lesson(b.lesson);
          const { box, inner } = lessonPicture(l);
          return (
            <li key={b.lesson}>
              <Once as="svg" k={keep(inner)} className="sketch" viewBox={box} aria-hidden="true" />
              <div>
                <h3>
                  <Link href={l.href}>{b.title}</Link>
                </h3>
                <p>{b.text}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The other way in, under the button: for people who can write a little code already. */
export const BuildFirst = () => (
  <p className="or">
    {t.build.text}{" "}
    <Link className="quiet" href={lesson(t.build.lesson).href}>
      {t.build.link}
    </Link>
  </p>
);
