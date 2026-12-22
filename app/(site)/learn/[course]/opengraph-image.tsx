import { COURSES } from "@/lib/courses";
import { C, og, OgWordmark, OG_SIZE } from "@/lib/og";
import { planOf, wayDown } from "@/lib/plan";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A free course from Catch the Error, drawn as layers of rock";
export const generateStaticParams = () => COURSES.map((c) => ({ course: c.slug }));

// The hole, seen from the side: the course's name on the sand, and its layers underneath in their own colours.
export default async function Image({ params }: { params: Promise<{ course: string }> }) {
  const plan = planOf((await params).course);
  const layers = wayDown(plan);
  return og(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: C.sand, color: C.ink, fontFamily: "Serif" }}>
      <div style={{ display: "flex", flexDirection: "column", padding: "52px 64px 40px", gap: 18 }}>
        <OgWordmark height={62} />
        <div style={{ display: "flex", fontSize: plan.title.length > 24 ? 84 : 98, lineHeight: 1, letterSpacing: -3, marginTop: 14 }}>{plan.title}</div>
        <div style={{ display: "flex", fontSize: 34, lineHeight: 1.3 }}>{plan.tagline}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        {layers.map((l) => (
          <div key={l.id} style={{ display: "flex", flex: 1, background: l.rock.bg }} />
        ))}
      </div>
    </div>,
  );
}
