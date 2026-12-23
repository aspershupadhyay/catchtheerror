import { LESSONS } from "@/lib/courses";
import { C, og, OgMarks, OgWordmark, OG_SIZE } from "@/lib/og";
import { lessonCard } from "@/lib/pictures/lesson";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A free lesson from Catch the Error";
export const generateStaticParams = () => LESSONS.map((l) => ({ course: l.course.slug, lesson: l.slug }));

/** the most room there is for the picture */
const ROOM = { w: 780, h: 350 };
/** the title on one line beside the logo: a letter is 7 of the 11 dots wide */
const titleSize = (title: string) => [66, 55, 44].find((s) => title.length * s * (7 / 11) <= 850) ?? 44;

// A lesson, shared: its name, its one line, and its picture as big as it'll go.
export default async function Image({ params }: { params: Promise<{ course: string; lesson: string }> }) {
  const p = await params;
  const l = LESSONS.find((x) => x.slug === p.lesson)!;
  const { marks, box } = lessonCard(l);
  return og(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: C.page, color: C.ink, padding: "50px 60px 44px", fontFamily: "Serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", fontFamily: "Title", fontSize: titleSize(l.title), lineHeight: 13 / 11 }}>{l.title}</div>
          <div style={{ display: "flex", maxWidth: 850, fontSize: 31, lineHeight: 1.35, color: C.soft }}>{l.line}</div>
        </div>
        <OgWordmark height={46} />
      </div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
        <OgMarks marks={marks} box={box} width={Math.min(ROOM.w, (ROOM.h * box[2]) / box[3])} />
      </div>
    </div>,
  );
}
