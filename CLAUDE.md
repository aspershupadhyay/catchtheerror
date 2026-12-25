# Working on catchtheerror.com

Read [docs/design-principles.md](docs/design-principles.md) before any design or UI work: it is the owner's taste,
learned screen by screen, and it overrides habit. The short version: a clean white page, black ink and one red; drawings
that look sketched by hand and only ever show the real subject; no boxes, stamps, mascots, jokes or filler; lessons that
start on the topic; one type scale; nothing hardcoded; verify at every width in both modes.

## How the owner wants work done

- **Ship it.** Once work is approved, open the pull request, wait for checks, squash-merge, wait for the deploy and
  check the live site. Don't ask again for each step.
- **Prototype big visual changes first** on a design canvas; build after approval.
- **Verify before reporting:** type check, unit tests, browser tests, screenshots at phone and desktop widths in light
  and dark, then the live site.
- **Nothing hardcoded:** copy and links live in `lib/site.ts` or `content/`; counts are worked out from the library.

## Map

- Design system and rules: `docs/design-system.md`, `styles/globals.css` (`@theme` tokens), `tests/unit/design-rules.test.ts`.
- Drawings: a lesson's are content, `content/drawings/<slug>.json`, drawn and checked by `lib/drawings/` (the language is `KINDS` in
  `check.ts`); never draw one in code. `lib/draw.ts` and `lib/pad.ts` (the pen), `lib/pictures/` (two old pictures, going), `lib/sketches.ts` (a course's and
  a part's), `components/site/Peek.tsx` (the cards in the contents lists), `components/mdx/kit/` (charts and tools, all
  on `Fig.tsx` and `Plot.tsx`), `styles/draw.css`. Pages: `components/site/`, `styles/site.css`. The site's words:
  `content/words.json`, `content/site.json`.
- Content: `content/library.json` (fields, goals, course order), `content/courses/`, `content/lessons/`, `content/drawings/`, `content/glossary.json`;
  read through `lib/plan.ts` and `lib/courses.ts`; checked by `lib/content-schema.ts`. How it's shaped: `CURRICULUM.md`.
- The lesson page: `components/reader/` (the bar, the ruler, `Lightbox.tsx` for opened pictures, `sound.ts`), `components/learn/Curriculum.tsx` and
  `lib/rail.ts` (the course beside it), `styles/reader.css`. How it's laid out: `docs/design-system.md`, "The lesson page".
- Lessons: the kinds are `TEMPLATES`, the blocks are `BLOCKS`, the ones we've dropped for good are `RETIRED`, all in
  `lib/lesson-rules.ts`; drawn by `components/mdx/`, `styles/kit.css`. A new block needs a plain-text version in `lib/markdown.ts`. How to write one:
  `docs/writing-lessons.md`; `scripts/check-lesson.mjs` and `scripts/run-code.py` check it.
- Code that runs: `scripts/runs.mjs` tests every Python box in the browser's Python and lists the ones that work in `content/runs.json`;
  `components/mdx/kit/runner.ts` and `public/python/` run them (`docs/design-system.md`, "Code that runs"). An exercise with a number for an answer
  checks itself (`lib/check-answer.ts`).
- Papers: `app/(site)/papers/` (the lists), `app/(reader)/papers/` (the reader and a daily paper, both on the lesson page's frame), `components/papers/`,
  `components/reader/Notes.tsx`, `lib/paper-html.ts` (made safe) then `lib/paper-shape.ts` (set out), `styles/papers.css`; content in `content/papers/`
  (`shelf.json`, `feed.json` from `scripts/papers.mjs`, `daily/<date>-<slug>/`). A new daily paper needs `scripts/explained.mjs` run for its PDF:
  `docs/design-system.md`, "Papers".
- Fast, and free to run: Cloudflare serves files for nothing and bills for requests that run the Worker, so a reader never runs it. Links are ordinary
  ones (`components/SmartLink.tsx`, never `next/link`), and a press on one changes the page in place, from one file that's fetched ahead
  (`lib/nav.ts`, `components/navigator.ts`; `scripts/files.mjs` writes the files). From code, use `goTo`, never the router. Markup is in a page once
  (`lib/once.ts`), and a lesson's tools load on their own (`components/mdx/kit/tools.tsx`). `tests/unit/free.test.ts`, `tests/e2e/fast.spec.ts` and
  `tests/e2e/navigate.spec.ts` hold all of it, with a limit on how heavy a page may be. One address: `www` sends people on (`wrangler.www.jsonc`).
- Being found: `lib/seo.ts`, `app/sitemap.ts`, `app/llms.txt/`, `scripts/text.mjs`, `scripts/indexnow.mjs`.
- Admin (Studio) and MCP server: `docs/admin.md`, `worker/`, `app/admin/`. A whole lesson can be written through either, with no code.
- Checks: `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`.
