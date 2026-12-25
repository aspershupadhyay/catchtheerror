# catchtheerror.com

**Catch the Error** is a small tech media house. Short videos live on YouTube and Instagram; this site is a free
library of courses on how AI and tech really work, for people who want the job, a career change or just to understand it.
Every lesson takes one topic and one example from ordinary life: a picture, the sum by hand, the formula, the code, problems to
try, and its words explained.

| Route | What |
| --- | --- |
| `/` | What we teach, a sentence you can write the way a chatbot does, and every part of the course. Words in `content/words.json` |
| `/learn` | Every course, ready or planned, and which to take for what |
| `/learn/[course]` | One line, one button, and the course's contents |
| `/learn/[course]/[lesson]` | A lesson, with the part it's in beside it |
| `/papers` | AI research papers, read on our page with your own marks and notes (`/papers/read?id=…`) |
| `/papers/daily` | One paper a day explained, with a calendar, sources, a PDF and a folder on GitHub |
| `/glossary` | Every term with a filter and the lesson that teaches it (DefinedTermSet JSON-LD) |
| `/about` | How we teach, and how to tell us about a mistake |
| `/brand` | The logo: why it's spelled wrong, the files, the colours |
| `/privacy`, `/terms`, `/data-deletion` | The legal pages Meta reviews for the Instagram app. Change a page's date when its wording changes |
| `/feed.xml`, `/sitemap.xml` | RSS of lessons, and the sitemap |
| `/llms.txt`, `/llms-full.txt`, `/learn/[course]/[lesson].md` | For AI assistants: a map of the library, all of it in one file, and each lesson as Markdown |

## The brand

**The logo has a mistake in it, already caught.** The name is written "Catch the Eror" and the red pen puts the missing
r back: a caret under the gap, the letter above it. That's what the site does: you get something wrong, you see where,
and it's fixed in front of you. Where the name is too long to read (tabs, app icons, avatars), an E with the caret
under it stands in. In plain text the name is always spelled properly.

**The look is a white page and a pen:** nearly nothing on the page, and drawings that look sketched by hand and only ever show
the real subject. All of it, with the reasons, is in [`docs/design-system.md`](docs/design-system.md).

**Type:** Departure Mono for titles and code, Newsreader for everything you read, and Excalifont for the handwriting inside
drawings. All self-hosted, under the SIL OFL. `tests/unit/design-rules.test.ts` fails on a font size, weight or colour typed
into a page.

| File | What |
| --- | --- |
| `scripts/logo-paths.py` | Draws the logo from the reading face and writes every vector file below (`python3 scripts/logo-paths.py`, needs fontTools) |
| `public/brand/{mark,wordmark}{,-light}.svg` | Vector logos for light and dark grounds. `lockup*.svg` is the wordmark under its old address |
| `lib/brand-paths.ts` | The same geometry, used by `components/Logo.tsx`, the Studio's covers and the sharing images |
| `app/icon.svg`, `app/apple-icon.png`, `public/brand/icon-*.png` | Favicon, touch and PWA icons |
| `public/brand/avatar.png`, `banner.png` | Channel avatar (1080²) and YouTube banner (2560×1440) |
| `public/brand/mascot*.png`, `app-icon-1024.png` | The mascot, used as the Instagram (Meta) app icon. Kept so its URLs keep working |
| `app/opengraph-image.png` | The home page's sharing picture, photographed from the real first screen by `scripts/og-home.mjs` |

`npm run brand` rebuilds the logo's PNGs from the SVGs.

## Architecture

| Piece | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, TypeScript, Turbopack) | Static today. Grows into forms, APIs and server rendering without a rewrite |
| Output | Static export (`out/`) | Nothing to run or patch on a server; the fastest and cheapest a site can be |
| Hosting | Cloudflare Workers static assets (`wrangler.jsonc`), plus a Worker (`worker/`) for the Studio API, its MCP server and paths with a `$` | Edge-served, free at this size, on the domain's own account |
| Content | `content/lessons/*.mdx`, their drawings in `content/drawings/*.json`, words in `content/glossary.json`, and the library's shape in `lib/courses.ts` | Content lives in git, reviewable like code |
| Styling | Tailwind CSS v4. Tokens live in one `@theme` in `styles/globals.css`, with the default palette, type scale, radii and shadows cleared so only house values exist. Scheme-aware colours flip in one place, so markup needs no `dark:` | Utilities in the markup; a small component layer only for MDX prose, syntax colours and range inputs |
| Drawings | SVG paths from `lib/draw.ts`, no library; most are made when the site is built. Motion is CSS | A chart costs the browser nothing, and `prefers-reduced-motion` goes straight to the result |
| Social cards | `next/og` at build time for courses and lessons, with the lesson's own picture; a photograph of the real first screen for the home page | Every link previews with its own title and question |

### Lessons and courses

All content is data, so the studio and the MCP server can add it by writing files:

- `content/library.json` holds the fields (subjects), the goals (what people are here for, and which courses get them
  there) and the order of the courses.
- `content/courses/<slug>.json` is a course: its `field`, title, short name, tagline, description, `outcomes`, what you
  need first (`start`), its drawing (`sketch`), colour (`tone`) and cover for its book in the Studio (`cover.art`), and its
  parts. A part has a `title` (the topic), a line about it (`blurb`), a drawing (`sketch`), `side` if it's optional, and its
  lessons, which are written lesson slugs or planned ones
  (`{ "planned": "Working title", "question": "The question it will answer" }`).
- `content/lessons/<slug>.mdx` is a written lesson. Its `meta` holds the title (the topic), the `line` under it, the words
  under its `picture`, its glossary `words`, the search title (`seo`), description (under 160), question, short `answer`, what you can do afterwards (`learn`), kind (`template`), minutes, level and dates.
- `content/words.json` is every sentence the site says outside a lesson.
- `content/site.json` is the site's own text: menu, footer, channels and the start lesson.

`scripts/content-index.mjs` builds the import list (`content/generated.ts`) before every dev, build, typecheck and
test run, and the build stops on any file that breaks the rules in `lib/content-schema.ts`. How courses are shaped and
ordered is in [CURRICULUM.md](CURRICULUM.md).

The kinds of lesson are `TEMPLATES`, and the components available in MDX are listed with
snippets in `BLOCKS`, both in `lib/lesson-rules.ts`. Code is highlighted at build
time; ```` ```text ```` blocks stay plain.

## Security

- **Content-Security-Policy:** `scripts/csp.mjs` runs after every build. It hashes each page's inline scripts and
  writes a per-page `<meta>` policy: scripts come only from `'self'` plus those exact hashes, with no
  `unsafe-inline` or `unsafe-eval`. Frames, objects, workers and foreign forms are blocked.
- **Headers** (`public/_headers`): `frame-ancestors 'none'`, HSTS, `nosniff`, `X-Frame-Options`, a strict
  `Permissions-Policy`, COOP, and long immutable caching for hashed assets. The deploy smoke test fails if they're
  missing.
- **No third parties:** fonts, images and scripts are all first-party.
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

- [ ] Maths for AI, part two onwards (the order is in [CURRICULUM.md](CURRICULUM.md))
- [ ] A newsletter for new lessons (the first real server code: switch to `@opennextjs/cloudflare`; the CSP and headers
      move into the Worker)
- [x] Privacy-friendly, cookieless analytics (Cloudflare Web Analytics), explained on `/privacy`
