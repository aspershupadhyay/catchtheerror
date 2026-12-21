import { COURSES, courseBySlug } from "@/lib/courses";
import { C, og, OgWordmark, OG_SIZE, TONE } from "@/lib/og";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A free course from Catch the Error";
export const generateStaticParams = () => COURSES.map((c) => ({ course: c.slug }));

export default async function Image({ params }: { params: Promise<{ course: string }> }) {
  const c = courseBySlug((await params).course)!;
  const tiles = c.modules.flatMap((m) => m.entries.map((e) => e.kind));
  return og(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: TONE[c.tone], color: C.ink, padding: 72, fontFamily: "Serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <span style={{ fontFamily: "Mono", fontSize: 24, opacity: 0.7 }}>{`free course · ${c.modules.length} modules · ${c.lessons.length} lessons open`}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", fontSize: 98, lineHeight: 1, letterSpacing: -3 }}>{c.title}</div>
        <div style={{ display: "flex", fontSize: 34, lineHeight: 1.3, opacity: 0.8 }}>{c.tagline}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <OgWordmark height={76} color={C.ink} />
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: 7, maxWidth: 520 }}>
          {tiles.map((k, i) => (
            <span
              key={i}
              style={{
                display: "flex",
                width: 14,
                height: 14,
                borderRadius: 7,
                background: k === "lesson" ? C.ink : "transparent",
                border: k === "lesson" ? "none" : `2px solid ${C.ink}`,
                opacity: k === "lesson" ? 1 : 0.45,
              }}
            />
          ))}
        </div>
      </div>
    </div>,
  );
}
