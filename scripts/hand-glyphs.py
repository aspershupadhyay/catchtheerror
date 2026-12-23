"""Takes what the server needs from the handwriting font: how wide each letter is (lib/drawings/widths.json, to check that a
drawing's words fit) and its outline (worker/studio/glyphs.json, to draw a preview picture without a browser).

    python scripts/hand-glyphs.py       run it again if public/fonts/excalifont changes. Needs fonttools and brotli
"""
import json, pathlib
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
font = TTFont(ROOT / "public/fonts/excalifont-v1.woff2")
cmap, glyphs, em = font.getBestCmap(), font.getGlyphSet(), font["head"].unitsPerEm
widths, outlines = {}, {}
for code, name in sorted(cmap.items()):
    ch = chr(code)
    widths[ch] = round(font["hmtx"][name][0] / em, 3)
    pen = DecomposingRecordingPen(glyphs)
    glyphs[name].draw(pen)
    rings, ring, at = [], [], (0, 0)
    for op, args in pen.value:
        if op == "moveTo":
            ring = [args[0]]; at = args[0]
        elif op == "lineTo":
            ring.append(args[0]); at = args[0]
        elif op == "qCurveTo":
            pts = list(args)
            # TrueType leaves out the points halfway between two handles
            for i, c in enumerate(pts[:-1]):
                end = pts[-1] if i == len(pts) - 2 else ((c[0] + pts[i + 1][0]) / 2, (c[1] + pts[i + 1][1]) / 2)
                for t in (0.5, 1):
                    ring.append(tuple((1 - t) ** 2 * at[k] + 2 * (1 - t) * t * c[k] + t * t * end[k] for k in (0, 1)))
                at = end
        elif op in ("closePath", "endPath") and len(ring) > 2:
            # whole hundredths of an em are finer than a pixel at the sizes we draw
            flat = [round(v * 200 / em) for p in ring for v in p]
            keep = [flat[i:i + 2] for i in range(0, len(flat), 2) if i == 0 or flat[i:i + 2] != flat[i - 2:i]]
            rings.append([v for p in keep for v in p])
    if rings:
        outlines[ch] = rings
(ROOT / "lib/drawings/widths.json").write_text(json.dumps(widths, ensure_ascii=False, separators=(",", ":")) + "\n", "utf8")
(ROOT / "worker/studio/glyphs.json").write_text(json.dumps(outlines, ensure_ascii=False, separators=(",", ":")) + "\n", "utf8")
print(len(widths), "letters")
