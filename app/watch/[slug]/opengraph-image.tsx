import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { cap, clip, day, sentence } from "@/lib/format";
import { C, og, OgWordmark, OG_SIZE } from "@/lib/og";
import { videoBySlug, VIDEOS } from "@/lib/videos";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A Catch the Error video: the claim and its catch";
export const generateStaticParams = () => VIDEOS.map((v) => ({ slug: v.slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const v = videoBySlug((await params).slug)!;
  // Satori can't read webp: convert the self-hosted frame to a png data URI.
  const frame = await sharp(await readFile(join(process.cwd(), "public/v", `${v.id}.webp`))).resize(354, 630, { fit: "cover" }).png().toBuffer();
  const src = `data:image/png;base64,${frame.toString("base64")}`;
  const title = clip(v.claim, 90);
  return og(
    <div style={{ width: "100%", height: "100%", display: "flex", background: C.ink, color: C.paper, fontFamily: "Sans" }}>
      <img src={src} width={354} height={630} style={{ objectFit: "cover" }} alt="" />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "56px 60px" }}>
        <div style={{ display: "flex", fontFamily: "Mono", fontSize: 22, color: C.muted }}>{`catch (e) · ${day(v.published)}`}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", fontSize: title.length > 50 ? 56 : 68, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2.4 }}>{title}</div>
          {v.catch ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, borderLeft: `6px solid ${C.red}`, paddingLeft: 22 }}>
              <span style={{ fontFamily: "Mono", fontSize: 20, color: C.redBright }}>the catch</span>
              <span style={{ fontSize: 28, fontWeight: 500, lineHeight: 1.3, color: "#e3e1db" }}>{cap(sentence(v.catch.replace(/^\d+\.\s*/, ""), 120))}</span>
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex" }}>
          <OgWordmark height={36} />
        </div>
      </div>
    </div>,
  );
}
