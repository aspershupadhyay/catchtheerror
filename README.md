# catchtheerror.com

**Catch the Error** is a small tech media house. Short videos live on YouTube and Instagram; this site is the free
library: short courses on how technology works, with hands-on tools inside the lessons, and a plain-language glossary. Every lesson answers
one question in under ten minutes, lets you try the idea, and lists where every number came from.

| Route | What |
| --- | --- |
| `/` | Three things to get wrong (draw a chart, cut a word, hire an AI), then the AI course as a pile of books. Words in `content/home.json` |
| `/learn` | Contents: a shelf of the five books, then every course, part and lesson in columns, as a List or a Map of cards |
| `/learn/[course]` | A course's contents hanging from its book, as a List or a Map of cards (written and planned lessons), then the other courses |
| `/learn/[course]/[lesson]` | The lesson workspace: curriculum sidebar with progress tiles, the question it answers, MDX body, contents, lesson bar |
| `/glossary` | Terms A to Z with a filter, each linked to the lesson that teaches it (DefinedTermSet JSON-LD) |
| `/about` | What we are, how we teach (`LEARN.md` in full), corrections |
| `/brand` | Brand kit: the idea behind the mark, downloads, palette, type, voice |
| `/privacy`, `/terms`, `/data-deletion` | The legal pages Meta reviews for the Instagram app. Change a page's date when its wording changes |
| `/feed.xml`, `/llms.txt`, `/sitemap.xml` | RSS of lessons, a plain-text map for AI agents, and the sitemap |

## The brand

**The logo has a mistake in it, already caught.** The name is written "Catch the Eror" and the red pen puts the missing
r back: a caret under the gap, the letter above it. That's what the site does: you get something wrong, you see where,
and it's fixed in front of you. Where the name is too long to read (tabs, app icons, avatars), an E with the caret
under it stands in. In plain text the name is always spelled properly.

**Inside a course, one tile is one lesson:** outlined while open, solid once you've finished it (progress
is saved in your browser), dashed while it's being written, and red for the one you're on. Course covers, the
curriculum sidebar and the lists of lessons use it (`components/Tiles.tsx`).

**Each course owns one flat colour** (sky, butter, sage, rose, lilac, clay) for its cover, hero and cards, so you always
know which shelf you're on. The rest of the palette is semantic:

| Token | Hex | Means |
| --- | --- | --- |
| Desk | `#F4F3EF` | The ground. Warm, quiet, never pure white |
| Ink | `#1C1B19` | Text, buttons, the letters of the name |
| Pen red | `#E5372A` (text `#C0291D`) | A correction, or where you are; the one thing to look at. Used rarely, so it always means something |
| Highlighter | `#F6E6B0` | The line worth keeping |
| Blue | `#2A4BDB` | Information, focus |
| Green | `#157347` | Done, correct |

Every text pairing meets WCAG AA in light and dark.

**Type is two voices:** Newsreader, a serif with optical sizes (headlines, interface and lessons), and Departure Mono,
a pixel monospace built from square pixels like our tiles (code, labels, counts and accents). Both are self-hosted,
under the SIL OFL.

**Sizes, weights, spacing and cards follow [`docs/design-system.md`](docs/design-system.md):** a fixed type scale
(17px body and lesson prose, about 70 characters a line, headings that don't shout), a 4px spacing grid, and quiet
cards. `tests/unit/design-rules.test.ts` fails on a hardcoded font size or weight, so the rules hold.

**Colour is OKLCH, from one formula.** Each course owns a hue; every shade (card, cover, ink, accent, dark mode) comes
from `oklch(L + dL·w, C·k, H)` in `lib/color.ts` and the same formula in CSS, so every course carries the same weight.
**Book covers are generated** at build time by `lib/covers.ts` into `/covers/*.svg`: halftone art of each subject's
idea, paper grain, one red element, transparent around the book. Both are explained in `docs/design-system.md`.

| File | What |
| --- | --- |
| `scripts/logo-paths.py` | Draws the logo from the reading face and writes every vector file below (`python3 scripts/logo-paths.py`, needs fontTools) |
| `public/brand/{mark,wordmark}{,-light}.svg` | Vector logos for light and dark grounds. `lockup*.svg` is the wordmark under its old address |
| `lib/brand-paths.ts` | The same geometry, used by `components/Logo.tsx`, lesson covers and the OG images |
| `app/icon.svg`, `app/apple-icon.png`, `public/brand/icon-*.png` | Favicon, touch and PWA icons |
| `public/brand/avatar.png`, `banner.png` | Channel avatar (1080²) and YouTube banner (2560×1440) |
| `public/brand/mascot*.png`, `app-icon-1024.png` | The mascot, used as the Instagram (Meta) app icon. Kept so its URLs keep working |

`npm run brand` rebuilds every PNG from the SVGs.

## Architecture

| Piece | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, TypeScript, Turbopack) | Static today. Grows into forms, APIs and server rendering without a rewrite |
| Output | Static export (`out/`) | Nothing to run or patch on a server; the fastest and cheapest a site can be |
| Hosting | Cloudflare Workers static assets (`wrangler.jsonc`), plus a Worker (`worker/`) for the Studio API, its MCP server and paths with a `$` | Edge-served, free at this size, on the domain's own account |
| Content | `content/lessons/*.mdx`, with the library's shape in `lib/courses.ts` and terms in `lib/glossary.ts` | Content lives in git, reviewable like code |
| Styling | Tailwind CSS v4. Tokens live in one `@theme` in `styles/globals.css`, with the default palette, type scale, radii and shadows cleared so only house values exist. Scheme-aware colours flip in one place, so markup needs no `dark:` | Utilities in the markup; a small component layer only for MDX prose, syntax colours and range inputs |
| Motion | CSS only: hover lifts, the red pen, the pile of books; the home page's chart is a plain canvas (`components/home/paper.ts`) | Works without JS and respects `prefers-reduced-motion` |
| Social cards | `next/og` at build time, per course and per lesson, in the course's colour | Every link previews with its own title and question |

### Lessons and courses

All content is data, so the studio and the MCP server can add it by writing files:

- `content/library.json` lists the courses in order.
- `content/courses/<slug>.json` is a course: title, short name, tagline, description, colour (`tone`), cover drawing
  (`cover.art`, one of the drawings in `lib/content-schema.ts`) and its parts. A part's lessons are written lesson slugs
  or planned ones (`{ "planned": "Working title", "question": "The question it will answer" }`).
- `content/lessons/<slug>.mdx` is a written lesson. Its `meta` holds the title, short title, description (under 160),
  question, common belief (`myth`), minutes, level, dates and cover.
- `content/site.json` is the site's own text: menu, footer, channels and the start lesson.

`scripts/content-index.mjs` builds the import list (`content/generated.ts`) before every dev, build, typecheck and
test run, and the build stops on any file that breaks the rules in `lib/content-schema.ts`. How courses are shaped and
ordered is in [CURRICULUM.md](CURRICULUM.md).

Components available in MDX: `Mistake`, `Fix`, `Note`, `Key`, `Figure`, `Sources`, `Quiz`, `CompoundingCalc`,
`TokenCost`, `LeadCheck` and `UrlAnatomy`. Code is highlighted at build time; ```` ```text ```` blocks stay plain.

## Security

- **Content-Security-Policy:** `scripts/csp.mjs` runs after every build. It hashes each page's inline scripts and
  writes a per-page `<meta>` policy: scripts come only from `'self'` plus those exact hashes, with no
  `unsafe-inline` or `unsafe-eval`. Frames, objects, workers and foreign forms are blocked.
- **Headers** (`public/_headers`): `frame-ancestors 'none'`, HSTS, `nosniff`, `X-Frame-Options`, a strict
  `Permissions-Policy`, COOP, and long immutable caching for hashed assets. The deploy smoke test fails if they're
  missing.
- **No third parties:** fonts, images and scripts are all first-party. `public/data/cutter-v1.json`, the word pieces behind the home page's name box, is
  OpenAI's `o200k_base` vocabulary (MIT, by way of `gpt-tokenizer`), cut down to what names use; it loads only when someone types a name. The tools in lessons run entirely in the page and send nothing.
- **Escaping:** JSON-LD escapes `<`, U+2028 and U+2029; plain code blocks are HTML-escaped. External links use
  `rel="noopener noreferrer"`.
- **CI:** read-only `GITHUB_TOKEN` and no persisted git credentials. Dependabot handles npm and Actions updates.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run brand      # rebuild the PNG icons and banner from the SVG logo
npm run build      # static site in out/, with per-page CSP
npm run preview    # build + wrangler dev (applies _headers like production)
npm run deploy     # build + wrangler deploy (needs CLOUDFLARE_API_TOKEN, or `npx wrangler login`)
npm test           # unit tests: content rules, lab maths, search (Vitest)
npm run test:e2e   # browser tests against out/: every page, alignment, search, theme, lesson tools (Playwright)
npm run verify     # all of the above, in order: what CI runs before anything ships
```

Pushing to `main` deploys (`.github/workflows/deploy.yml`, which needs the `CLOUDFLARE_API_TOKEN` repository
secret), but only after the type check, unit tests, build and browser tests pass. Pull requests run the same checks
(`check.yml`). The Studio at `/admin` (sign-in with two-factor, editing through draft pull requests, and an MCP server for
Claude at `/admin/mcp`) is described in [docs/admin.md](docs/admin.md).

## Next

- [ ] Write the planned lessons (the dashed tiles in `lib/courses.ts`)
- [ ] A newsletter for new lessons (the first real server code: switch to `@opennextjs/cloudflare`; the CSP and headers
      move into the Worker)
- [ ] Privacy-friendly, cookieless analytics (Cloudflare Web Analytics), announced on `/privacy` first
