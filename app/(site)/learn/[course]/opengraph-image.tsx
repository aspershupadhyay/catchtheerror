import { C, og, OgSketch, ogTitle, OgWordmark, OG_SIZE } from "@/lib/og";
import { planOf, PLANS } from "@/lib/plan";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A free course from Catch the Error";
export const generateStaticParams = () => PLANS.map((p) => ({ course: p.slug }));

export default async function Image({ params }: { params: Promise<{ course: string }> }) {
  const plan = planOf((await params).course);
  return og(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: C.page, color: C.ink, padding: "60px 64px 48px", fontFamily: "Serif" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
        <OgWordmark height={58} />
        <div style={ogTitle(plan.title, 21)}>{plan.title}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 40 }}>
        <div style={{ display: "flex", flex: 1, fontSize: 32, lineHeight: 1.35, color: C.soft }}>{plan.tagline}</div>
        <OgSketch name={plan.sketch} width={430} />
      </div>
    </div>,
  );
}
