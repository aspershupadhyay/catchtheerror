import { C, og, OgMark, OgWordmark, OG_SIZE } from "@/lib/og";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Catch the Error: every big claim has a catch.";

export default async function Image() {
  return og(
    <div style={{ width: "100%", height: "100%", display: "flex", background: C.ink, color: C.paper, padding: 72, fontFamily: "Sans" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
        <div style={{ display: "flex", fontFamily: "Mono", fontSize: 24, color: C.muted }}>catch (e) · a tech media house</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 108, fontWeight: 800, lineHeight: 0.95, letterSpacing: -4.5 }}>
          <span>Every big claim</span>
          <span style={{ display: "flex" }}>
            has a&nbsp;<span style={{ fontFamily: "Serif", fontStyle: "italic", fontWeight: 400, color: C.redBright, letterSpacing: -2 }}>catch.</span>
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <OgWordmark height={44} />
          <span style={{ fontFamily: "Mono", fontSize: 22, color: C.muted }}>catchtheerror.com</span>
        </div>
      </div>
      <div style={{ display: "flex", position: "absolute", right: 64, top: 60 }}>
        <OgMark height={150} />
      </div>
    </div>,
  );
}
