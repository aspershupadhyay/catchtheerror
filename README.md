# catchtheerror.com

**Catch the Error** is a tech media house for AI and software. Every claim gets shown at its best, then we ask
*"so, what's the catch?"* and answer with sources you can open. Short videos are the front door. Lessons go one
level deeper, and the site is where the receipts live.

| Route | What |
| --- | --- |
| `/` | Hero with a live "claim linter" (real claims, real catches), the latest catches, the three formats, how a catch is made (scrollytelling), lessons, house rules |
| `/watch` | Every video, grouped by month, with the latest one featured |
| `/watch/[slug]` | One page per video: the claim, the catch, your call, the receipts (sources), corrections, older/newer |
| `/learn`, `/learn/[slug]` | Free lessons in MDX. Each one is built around a common mistake and has interactive calculators, quizzes, code and sources |
| `/about` | The house, the name, the seven house rules, how corrections work |
| `/brand` | Brand kit: logo downloads, palette with contrast ratios, type, voice |
| `/privacy` | No cookies, no trackers |
| `/feed.xml`, `/llms.txt`, `/sitemap.xml` | RSS (videos and lessons), a plain-text map for AI agents, and the sitemap with images |

## The brand

**The mark is `catch (e)`.** In code, `catch (e)` is where errors get handled. The mark shows that moment: two
brackets cupping a red **e** that's tipping over, an error caught mid-fall. The wordmark sets *catch the error* in
lowercase with the spell-checker's red squiggle under **error**, a signal every reader already understands: look again.

**The design is a proof desk.** Pages are sheets of paper on a quiet desk, and one instrument carries the brand: the
editor's red pen. It strikes a wrong word and writes the right one above it, circles the catch and leaves margin notes,
and it's used sparingly so it always means "this is the catch". Real objects sit on the desk: a thermal receipt for
the sources, a sticky note with the question, a phone with the short, and a notebook for each lesson (drawn in SVG,
`components/Cover.tsx`).

**Colour is semantic,** borrowed from editors and proofreaders:

| Token | Hex | Means |
| --- | --- | --- |
| Desk | `#F4F3EF` | The ground. Warm, quiet, never pure white |
| Ink | `#1C1B19` | Text, buttons, the brackets of the mark |
| Pen red | `#E5372A` (text `#C0291D`) | The error, the catch. Used rarely, so it always means something |
| Highlighter | `#F6E6B0` | The line worth keeping |
| Blue | `#2A4BDB` | Learning, information, focus |
| Green | `#157347` | A passing check, sources verified |

Lesson covers use muted pastels (sky, butter, rose, sage, lilac, clay) so a shelf of them reads as a set. Every text
pairing meets WCAG AA in light and dark.

**Type has three voices:** Schibsted Grotesk (the house voice for headlines and UI), Newsreader (long reading, with
an italic that raises an eyebrow) and JetBrains Mono (code, diagnostics, metadata). All three are self-hosted and
variable, under the SIL OFL.

| File | What |
| --- | --- |
| `public/brand/{mark,wordmark,lockup}{,-light}.svg` | Vector logos for light and dark grounds. Letters are outlined paths |
| `lib/brand-paths.ts` | The same outlines, used by `components/Logo.tsx` and the OG images |
| `app/icon.svg`, `app/apple-icon.png`, `public/brand/icon-*.png` | Favicon, touch and PWA icons |
| `public/brand/avatar.png`, `banner.png` | Channel avatar (1080²) and YouTube banner (2560×1440) |

`npm run brand` rebuilds every PNG from the SVGs.

## Architecture

| Piece | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, TypeScript, Turbopack) | Static today. Grows into forms, APIs and server rendering without a rewrite |
| Output | Static export (`out/`) | Nothing to run or patch on a server; the fastest and cheapest a site can be |
| Hosting | Cloudflare Workers static assets (`wrangler.jsonc`) | Edge-served, free at this size, on the domain's own account |
| Content | `content/videos.json` (from the channel feed) and `content/lessons/*.mdx` | Content lives in git, reviewable like code |
| Styling | Tailwind CSS v4. Tokens live in one `@theme` in `styles/globals.css`, with the default palette, type scale, radii and shadows cleared so only house values exist. Scheme-aware colours flip in one place, so markup needs no `dark:` | Utilities in the markup; a small component layer only for MDX prose, syntax colours, paper textures and proof marks |
| Motion | CSS only: scroll-driven reveals, the pen drawing its circle, hover lifts. One client component animates (the linter) | Works without JS and respects `prefers-reduced-motion` |
| Social cards | `next/og` at build time, per video and per lesson | Every link previews with its own claim and catch |

### Videos

`npm run videos` (`scripts/fetch-videos.mjs`) reads the channel's public RSS feed and parses each description into
hook, context, catch, question, sources and tags. It saves self-hosted 540×960 WebP stills to `public/v/` and merges
everything into `content/videos.json`. Slugs never change once published, and if YouTube is unreachable the snapshot is
kept as is. The deploy workflow runs it on every deploy and every six hours, so new uploads appear without a push. The
feed only lists the latest 15, so run it locally and commit now and then to keep older videos in the snapshot.

### Lessons

Add `content/lessons/<slug>.mdx` that exports a `meta` (title, description, the common mistake, minutes, level,
outcomes, related videos), then register it in `lib/lessons.ts`. These components are available in MDX: `Mistake`,
`Fix`, `Note`, `Key`, `Figure`, `Watch`, `Sources`, `Quiz`, `CompoundingCalc` and `TokenCost`. Code is highlighted
at build time.

## Security

- **Content-Security-Policy:** `scripts/csp.mjs` runs after every build. It hashes each page's inline scripts and
  writes a per-page `<meta>` policy: scripts come only from `'self'` plus those exact hashes, with no
  `unsafe-inline` or `unsafe-eval`. Frames are limited to `youtube-nocookie.com`, and objects, workers and foreign
  forms are blocked.
- **Headers** (`public/_headers`): `frame-ancestors 'none'`, HSTS, `nosniff`, `X-Frame-Options`, a strict
  `Permissions-Policy`, COOP, and long immutable caching for hashed assets. The deploy smoke test fails if they're
  missing.
- **No third parties on load:** fonts, images and scripts are all first-party. The YouTube player is a click-to-load
  facade on `youtube-nocookie.com`, so nothing reaches Google until you press play.
- **Untrusted text is never HTML:** video descriptions are rendered as React elements, and links only become anchors
  for `http(s)` URLs. JSON-LD escapes `<`, U+2028 and U+2029. External links use `rel="noopener noreferrer"`.
- **CI:** read-only `GITHUB_TOKEN` and no persisted git credentials. Dependabot handles npm and Actions updates.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run videos     # refresh content/videos.json + thumbnails from the channel feed
npm run build      # static site in out/, with per-page CSP
npm run preview    # build + wrangler dev (applies _headers like production)
npm run deploy     # build + wrangler deploy (needs CLOUDFLARE_API_TOKEN, or `npx wrangler login`)
```

Pushing to `main` deploys (`.github/workflows/deploy.yml`, which needs the `CLOUDFLARE_API_TOKEN` repository
secret). Pull requests are type-checked and built (`check.yml`).

## Next

- [ ] `hello@catchtheerror.com` via Cloudflare Email Routing
- [ ] "Send us a claim" form and newsletter (the first server code: switch to `@opennextjs/cloudflare`; the CSP and
      headers move into the Worker)
- [ ] Corrections log page fed from pinned comments
- [ ] Privacy-friendly, cookieless analytics (Cloudflare Web Analytics), announced on `/privacy` first
