import { LESSONS } from "@/lib/courses";
import { CREAM } from "@/lib/dig/strata";
import { C, og, OgWordmark, OG_SIZE } from "@/lib/og";
import { placeOf } from "@/lib/plan";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A free lesson from Catch the Error";
export const generateStaticParams = () => LESSONS.map((l) => ({ course: l.course.slug, lesson: l.slug }));

export default async function Image({ params }: { params: Promise<{ course: string; lesson: string }> }) {
  const p = await params;
  const l = LESSONS.find((x) => x.slug === p.lesson)!;
  const { rock, title } = placeOf(l).layer;
  return og(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: rock.bg, color: rock.fg, padding: 68, fontFamily: "Serif" }}>
      <OgWordmark height={62} color={rock.fg} mistake={rock.fg === CREAM ? C.yellow : C.red} />
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", fontSize: l.title.length > 40 ? 76 : 96, lineHeight: 1.02, letterSpacing: -2.4 }}>{l.title}</div>
        <div style={{ display: "flex", fontSize: 38, lineHeight: 1.3 }}>{l.question}</div>
      </div>
      <div style={{ display: "flex", fontSize: 30 }}>{title}</div>
    </div>,
  );
}
