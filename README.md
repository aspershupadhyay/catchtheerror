# catchtheerror.com

The home of **Catch the Error**: short videos on AI and tech. We show the hype at its best, then ask
*"what's the catch?"* and answer it with sources.

One page for now: the animated logo (the "e" falls below the line, the red pen catches it), what we do, how every
video works, and links to [YouTube](https://www.youtube.com/@catchtheerrorr) and
[Instagram](https://www.instagram.com/catchtheerror/).

## Stack, and why

| Piece | Choice | Why |
| --- | --- | --- |
| Framework | **Next.js 16** (App Router, TypeScript) | The same stack as the studio (voicebox-gpu `mcp/`). Grows from one static page to pages per video, a blog, forms and APIs without a rewrite. |
| Output | **Static export** (`output: "export"` → `out/`) | Nothing to run on a server today: the fastest and cheapest a site can be. |
| Hosting | **Cloudflare Workers, static assets** (`wrangler.jsonc`) | The domain is already on Cloudflare (same account as the studio). Free at this size, served from the edge. |
| Styling | Plain CSS with brand tokens (`app/globals.css`) | One page doesn't need a CSS framework; the tokens are the brand. |
| Fonts | Self-hosted woff2 (`public/fonts/`) | Jost, Instrument Serif, Courier Prime: the brand's faces, no third-party requests. |

**When it needs a server** (newsletter sign-up, contact form, an API, server-rendered pages): remove `output: "export"`
from `next.config.ts`, `npm i @opennextjs/cloudflare`, add `open-next.config.ts`, and point `wrangler.jsonc` at
`.open-next/worker.js` (exactly how voicebox-gpu `mcp/` runs). Same app, same host, same domain.

## The brand

`docs/BRAND.md` in voicebox-gpu is the source of truth: paper `#E7E5E1`, ink `#1B1A18`, graphite `#A6A49F`, and one
accent, the red pen `#D8463A`. No gradients, no purple, no pure black or white.

| File | What |
| --- | --- |
| `public/brand/logo.svg` | The full lockup: **c t** on the baseline, **e** fallen below it, circled in red pen, *CATCH - THE - ERROR* underneath. Letters are outlined paths, so it renders the same everywhere. |
| `public/brand/mark.svg` | The mark without the tagline (the header). |
| `public/brand/mascot.png` | The mascot (transparent): a round ink character peeking over a fact-check card, the fallen **e** circled in red pen. The face of the channel: home hero, profile pictures. |
| `public/brand/mascot-avatar.png`, `app/icon.png`, `app/apple-icon.png`, `public/brand/app-icon-1024.png` | The mascot on red, from 96 px to 1024 px: header, favicon, home-screen icon, the Meta app and the Instagram profile picture. |
| `public/og.png` | The link preview card (1200×630): the mascot and the line. |
| `lib/ident.ts` | The animated logo, ported from the video ident (`promo/brand/cte.js`). The home hero now shows the mascot; the lockup (`logo.svg`) stays the official logo in the footer, the videos and anything formal. |

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/
npm run deploy     # build + wrangler deploy (needs CLOUDFLARE_API_TOKEN, or `npx wrangler login`)
```

Pushing to `main` deploys (`.github/workflows/deploy.yml`, needs the `CLOUDFLARE_API_TOKEN` repository secret).
Pull requests are type-checked and built (`check.yml`).

## Plan

**Now (v0, this page)**
- [x] Logo as vector files (lockup, mark, favicon, social card)
- [x] One page: animated logo, the promise, how a video works, the question, channel links
- [x] SEO basics: title, description, Open Graph card, sitemap, robots, a 404 that catches the error
- [x] Deploy to catchtheerror.com (+ www) on Cloudflare

**Next, when there's a reason**
- [ ] Latest videos on the page (YouTube feed, fetched at build time)
- [ ] Email for the channel (`hello@catchtheerror.com` via Cloudflare Email Routing)
- [ ] Newsletter / "send us a claim to check" form (first thing that needs a server: switch to OpenNext, above)
- [ ] A page per video with its sources (the receipts), so every catch can be linked and found in search
- [ ] Privacy-friendly analytics (Cloudflare Web Analytics)
