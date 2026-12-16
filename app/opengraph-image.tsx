import { C, og, OgMark, OgWordmark, OG_SIZE, TONE } from "@/lib/og";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Catch the Error: tech, explained until it clicks.";

export default async function Image() {
  const tiles = [TONE.sky, TONE.sky, TONE.butter, C.red, TONE.sage, TONE.rose];
  return og(
    <div style={{ width: "100%", height: "100%", display: "flex", background: C.ink, color: C.paper, padding: 72, fontFamily: "Sans" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
        <div style={{ display: "flex", fontFamily: "Mono", fontSize: 24, color: C.muted }}>a free library for learning tech</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 104, fontWeight: 800, lineHeight: 0.95, letterSpacing: -4.5 }}>
          <span>Tech, explained</span>
          <span style={{ display: "flex", alignItems: "flex-end" }}>
            until it clicks
            <span style={{ display: "flex", width: 34, height: 34, background: C.red, borderRadius: 7, marginLeft: 8, marginBottom: 14 }} />
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <OgWordmark height={44} />
          <div style={{ display: "flex", gap: 12 }}>
            {tiles.map((t, k) => (
              <span key={k} style={{ display: "flex", width: 36, height: 36, borderRadius: 8, background: t, transform: t === C.red ? "rotate(14deg)" : "rotate(0deg)" }} />
            ))}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", position: "absolute", right: 72, top: 60 }}>
        <OgMark height={140} />
      </div>
    </div>,
  );
}
