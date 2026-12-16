#!/usr/bin/env bash
# Subset the self-hosted fonts to the characters the site uses, keeping every axis and OpenType feature.
# The full files are ~70KB each; the subsets are about half. Run it on the full Geist files (from the `geist` npm
# package or github.com/vercel/geist-font), then commit the results in app/fonts/. Needs: pip install fonttools brotli
# Ranges: Latin, Latin-1 and Extended-A, Greek, punctuation, super/subscripts, currency, arrows, maths, technical
# symbols (⌘ ⌥ ⇧), box drawing (code diagrams), check marks.
set -euo pipefail
SRC="${1:?usage: scripts/subset-fonts.sh <dir with geist.woff2, geist-mono.woff2, geist-pixel-square.woff2>}"
OUT="$(dirname "$0")/../app/fonts"
UNICODES="U+0020-007E,U+00A0-017F,U+0370-03FF,U+2000-206F,U+2070-209F,U+20A0-20CF,U+2100-214F,U+2190-21FF,U+2200-22FF,U+2300-23FF,U+2500-257F,U+25A0-25FF,U+2713-2717,U+FFFD"
for f in geist geist-mono geist-pixel-square; do
  pyftsubset "$SRC/$f.woff2" --unicodes="$UNICODES" --layout-features='*' --flavor=woff2 --output-file="$OUT/$f.woff2"
done
ls -la "$OUT"/*.woff2
