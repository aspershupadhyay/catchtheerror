# Design audit: hierarchy, structure and clarity

> History: this is about the site before the dig (the dinosaur design). Today's rules are in
> [design-system.md](design-system.md).

December 2026. Every page was checked at 360, 390, 768, 1024, 1280 and 1440px, in light and dark, against three
questions: does the eye land on the most important thing first, does the layout share one grid, and can a first-time
visitor tell what to do without reading paragraphs. fanout.sh was the reference for visual density and
"show, don't tell".

## Fixed in this pass

| # | Where | Problem | Fix |
| - | ----- | ------- | --- |
| 1 | Lesson pages | The header sat on the 1240px site container while the lesson used a 1440px workspace, so the logo and menu floated inward of the course rail and the lesson. | One workspace grid (`wrap-app app-grid`) shared by the header, the lesson and the bottom bar: the logo sits over the rail, the menu starts exactly where the lesson does (both at 368px on a 1440px screen). |
| 2 | Home hero | Explained the library in a paragraph, with a chart of tiles beside it. | A centred promise and one button, on a desk of real pieces cut from lessons: a question on a sticky note, a lab's result, a URL taken apart, an HTTP exchange, a check question. Narrower screens get the same pieces as a swipeable row. |
| 3 | Course covers | Colour and name only, so five covers read as five swatches. | Each cover draws its course's core idea: a relay of hand-offs (web), text cut into tiles (AI), a branch graph (Git), a lock made of tiles (security), boxes passing a request (systems). |
| 4 | Home and /learn | Open and planned courses had equal weight, so the eye couldn't tell where to begin. | Open courses lead, larger, with the three things you'll be able to do. Planned courses follow, smaller, labelled "soon". |
| 5 | Course pages | A module map duplicated the curriculum directly below it. Planned lessons were large empty cards saying "being written". | A three-card brief instead (who it's for, what you need first, what you'll be able to do). Planned lessons are compact rows that show the question each will answer, so the route is clear before the lessons exist. |
| 6 | Lesson bar | Two "next" controls (an arrow and a button) and a course counter that didn't line up with anything. | One primary Next, a back arrow, and "All lessons · 1 of 2" under the rail. |
| 7 | Lesson title block | Took almost a full screen before the lesson began. | Tighter padding, a measured title width and a smaller cover. |
| 8 | "How a lesson works" | Four cards of text. | Four cut-outs of the real thing, one per step, each with a three-word caption. |
| 9 | End of home | Two text cards (labs, glossary). | Four doors, each with a glimpse of what's behind it: a lab chart, a glossary entry, the house rules, how a fix looks. |
| 10 | URL lesson | The title block's summary and "The question" card opened with the same sentence. | The summary now starts where the question ends. |
| 11 | Roadmap | Nothing showed what was coming or how courses were organised. | The map: every course, module and lesson as tiles, planned ones dashed, with titles on hover. On home (`#map`). |

## Still open

- **Label inflation.** The mono uppercase label is used for almost every kicker, so labels stop standing out. Keep
  it for metadata (codes, counts, dates) and let section titles carry the hierarchy.
- **Footer on lesson pages.** The big "Learn one thing today" band repeats on every lesson, under the lesson's own
  next-lesson card. A slimmer footer there would end the lesson more cleanly.
- **Analytics beacon.** Cloudflare injects its Web Analytics script and the CSP blocks it. Turn off automatic
  injection in the Cloudflare dashboard, or allow it and say so on /privacy first.

## Second pass

- **Type:** one family, Geist, in three voices (sans, mono, and Geist Pixel Square for one accent word). Body text is
  16px, reading text 16–17px at 1.7 line height, headings at weight 580 with tight tracking.
- **Header:** the four sections sit on a recessed track with the current page raised; search (⌘K or /) and a
  light/dark/system switch sit on the right.
- **Home desk:** notebook stacks carrying their lessons' real questions replaced the mixed cards.
- **Tests:** every alignment rule above is now a browser test (`tests/e2e/layout.spec.ts`), so a change that breaks the
  grid fails before it ships.

## How to keep it this way

- New full-width workspace pages use `wrap-app app-grid`. Everything else uses `wrap`. Don't introduce a third
  container.
- One primary action per screen (`btn-ink`). Everything else is `btn-line` or a text link.
- Show the thing before describing it: if a section needs a paragraph to explain itself, it needs a picture instead.
- Course structure lives in `lib/courses.ts`; the rules for shaping it are in [CURRICULUM.md](../CURRICULUM.md).
