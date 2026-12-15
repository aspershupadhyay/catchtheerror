import { C, og, OgMark, OgWordmark, OG_SIZE } from "@/lib/og";
import { LESSONS, lessonBySlug } from "@/lib/lessons";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A Catch the Error lesson";
export const generateStaticParams = () => LESSONS.map((l) => ({ slug: l.slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const l = lessonBySlug((await params).slug)!;
  const n = LESSONS.findIndex((x) => x.slug === l.slug) + 1;
  return og(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: C.blue, color: C.paper, padding: 72, fontFamily: "Sans" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <span style={{ fontFamily: "Mono", fontSize: 24, color: "#c9d0fb" }}>{`lesson ${String(n).padStart(2, "0")} · ${l.minutes} min · free`}</span>
        <OgMark height={90} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
        <div style={{ display: "flex", fontSize: l.title.length > 40 ? 76 : 92, fontWeight: 800, lineHeight: 0.98, letterSpacing: -3.4 }}>{l.title}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28 }}>
          <span style={{ fontFamily: "Mono", fontSize: 20, color: C.yellow }}>common error</span>
          <span style={{ fontFamily: "Serif", fontStyle: "italic", textDecoration: "line-through", textDecorationColor: C.yellow }}>{l.mistake}</span>
        </div>
      </div>
      <div style={{ display: "flex" }}>
        <OgWordmark height={38} />
      </div>
    </div>,
  );
}
