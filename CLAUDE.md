# Working on catchtheerror.com

Read [docs/design-principles.md](docs/design-principles.md) before any design or UI work: it is the owner's taste,
learned screen by screen, and it overrides habit. The short version: one world on every page (the dinosaurs and the
dig), plain words that say this is a place to learn, loud pictures and a quiet interface, show don't tell, one type
scale, colour as a system, no card grids, nothing hardcoded, verify at every width in both modes.

## How the owner wants work done

- **Ship it.** Once work is approved, open the pull request, wait for checks, squash-merge, wait for the deploy and
  check the live site. Don't ask again for each step.
- **Prototype big visual changes first** on a design canvas; build after approval.
- **Verify before reporting:** type check, unit tests, browser tests, screenshots at phone and desktop widths in light
  and dark, then the live site.
- **Nothing hardcoded:** copy and links live in `lib/site.ts` or `content/`; counts are worked out from the library.

## Map

- Design system and rules: `docs/design-system.md`, `styles/globals.css` (`@theme` tokens), `tests/unit/design-rules.test.ts`.
- The pictures and the game: `components/dig/`, `lib/dig/`, `styles/dig.css`. The site's words: `content/game.json`,
  `content/dig.json`, `content/site.json`.
- Content: `content/library.json` (fields, goals, course order), `content/courses/`, `content/lessons/`, `lib/glossary.ts`;
  read through `lib/plan.ts` and `lib/courses.ts`; checked by `lib/content-schema.ts`. How it's shaped: `CURRICULUM.md`.
- Lessons: the kinds and their parts are `TEMPLATES`, the blocks are `BLOCKS`, both in `lib/lesson-rules.ts`; drawn by
  `components/mdx/`, `styles/kit.css`. A new block needs a plain-text version in `lib/markdown.ts`. How to write one:
  `docs/writing-lessons.md`; `scripts/check-lesson.mjs` and `scripts/run-code.py` check it.
- Being found: `lib/seo.ts`, `app/sitemap.ts`, `app/llms.txt/`, `scripts/text.mjs`, `scripts/indexnow.mjs`.
- Admin (Studio) and MCP server: `docs/admin.md`, `worker/`, `app/admin/`.
- Checks: `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`.
