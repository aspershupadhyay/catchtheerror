import { LESSONS, courseBySlug } from "@/lib/courses";
import { C, og, OgMark, OgWordmark, OG_SIZE, TONE } from "@/lib/og";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A free lesson from Catch the Error";
export const generateStaticParams = () => LESSONS.map((l) => ({ course: l.course.slug, lesson: l.slug }));

export default async function Image({ params }: { params: Promise<{ course: string; lesson: string }> }) {
  const p = await params;
  const l = courseBySlug(p.course)!.lessons.find((x) => x.slug === p.lesson)!;
  return og(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: TONE[l.course.tone], color: C.ink, padding: 72, fontFamily: "Sans" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <span style={{ fontFamily: "Mono", fontSize: 24, opacity: 0.7 }}>{`${l.course.title.toLowerCase()} · lesson ${l.code} · ${l.minutes} min · free`}</span>
        <OgMark height={84} ink={C.ink} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
        <div style={{ display: "flex", fontSize: l.title.length > 40 ? 76 : 92, fontWeight: 800, lineHeight: 0.98, letterSpacing: -3.4 }}>{l.title}</div>
        <div style={{ display: "flex", fontFamily: "Serif", fontStyle: "italic", fontSize: 32, opacity: 0.8 }}>{l.question}</div>
      </div>
      <div style={{ display: "flex" }}>
        <OgWordmark height={36} color={C.ink} />
      </div>
    </div>,
  );
}
