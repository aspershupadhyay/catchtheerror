import "@/styles/home.css";
import Link from "@/components/SmartLink";
import Pile from "@/components/home/Pile";
import Play from "@/components/home/Play";
import { fill, HOME } from "@/components/home/words";
import { lessonBySlug } from "@/lib/courses";
import { planOf } from "@/lib/plan";

// The home page: three things to get wrong, then the course they come from. Its words are in content/home.json, the
// course's in content/courses/, and every number is worked out from those.

const lesson = (slug: string) => {
  const l = lessonBySlug(slug);
  if (!l) throw new Error(`content/home.json names a lesson that doesn't exist: ${slug}`);
  return { href: l.href, title: l.title };
};
const plan = planOf(HOME.course.slug);
/** the part that opens first: the one with the most to read */
const fullest = plan.parts.reduce((best, p, i) => (p.written > plan.parts[best].written ? i : best), 0);

export default function Home() {
  const { course: C, close } = HOME;
  return (
    <>
      <Play lessons={{ draw: lesson(HOME.draw.lesson), cut: lesson(HOME.cut.lesson), hire: lesson(HOME.hire.lesson) }} />

      <section id="course" className="wrap mt-section" aria-labelledby="course-h">
        <h2 id="course-h" className="head text-h1">
          {plan.title}
        </h2>
        <p className="mt-4 max-w-[58ch] text-lede text-ink-2">{C.lead}</p>
        <Pile parts={plan.parts} first={fullest} />
        <div className="mt-8 flex flex-wrap items-start justify-between gap-x-12 gap-y-6">
          <p className="max-w-[58ch] text-ink-2">
            {C.order} {fill(C.key, { written: plan.written, left: plan.total - plan.written })}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href={plan.href} className="btn btn-ink">
              {C.open}
            </Link>
            <Link href="/learn" className="hm-text">
              {C.all}
            </Link>
          </div>
        </div>
      </section>

      <section className="wrap mt-section">
        <p className="head max-w-[34ch] text-display">
          {close.text}{" "}
          <Link href={close.href} className="link">
            {close.link}
          </Link>{" "}
          {close.end}
        </p>
      </section>
    </>
  );
}
