import { LESSONS } from "@/lib/courses";
import { C, og, OgSketch, ogTitle, OgWordmark, OG_SIZE } from "@/lib/og";
import { placeOf } from "@/lib/plan";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A free lesson from Catch the Error";
export const generateStaticParams = () => LESSONS.map((l) => ({ course: l.course.slug, lesson: l.slug }));

export default async function Image({ params }: { params: Promise<{ course: string; lesson: string }> }) {
  const p = await params;
  const l = LESSONS.find((x) => x.slug === p.lesson)!;
  const { part, plan } = placeOf(l);
  return og(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: C.page, color: C.ink, padding: "60px 64px 52px", fontFamily: "Serif" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
        <OgWordmark height={58} />
        <div style={ogTitle(l.title, 40)}>{l.title}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ display: "flex", fontSize: 32, color: C.soft }}>{part.title}</div>
        <OgSketch name={part.sketch ?? plan.sketch} width={330} />
      </div>
    </div>,
  );
}
