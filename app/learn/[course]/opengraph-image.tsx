import { COURSES, courseBySlug } from "@/lib/courses";
import { C, og, OgMark, OgWordmark, OG_SIZE, TONE } from "@/lib/og";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A free course from Catch the Error";
export const generateStaticParams = () => COURSES.map((c) => ({ course: c.slug }));

export default async function Image({ params }: { params: Promise<{ course: string }> }) {
  const c = courseBySlug((await params).course)!;
  const tiles = c.modules.flatMap((m) => m.entries.map((e) => e.kind));
  return og(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: TONE[c.tone], color: C.ink, padding: 72, fontFamily: "Sans" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <span style={{ fontFamily: "Mono", fontSize: 24, opacity: 0.7 }}>{`free course · ${c.modules.length} modules · ${c.lessons.length} lessons open`}</span>
        <OgMark height={84} ink={C.ink} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", fontSize: 110, fontWeight: 800, lineHeight: 0.95, letterSpacing: -4.5 }}>{c.title}</div>
        <div style={{ display: "flex", fontFamily: "Serif", fontStyle: "italic", fontSize: 32, opacity: 0.8 }}>{c.tagline}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <OgWordmark height={36} color={C.ink} />
        <div style={{ display: "flex", gap: 10 }}>
          {tiles.map((k, i) => (
            <span
              key={i}
              style={{
                display: "flex",
                width: 30,
                height: 30,
                borderRadius: 7,
                background: i === 0 && k === "lesson" ? C.red : k === "lesson" ? C.ink : "transparent",
                border: k === "lesson" ? "none" : `3px dashed ${C.ink}`,
                opacity: k === "lesson" ? 1 : 0.4,
                transform: i === 0 && k === "lesson" ? "rotate(14deg)" : "rotate(0deg)",
              }}
            />
          ))}
        </div>
      </div>
    </div>,
  );
}
