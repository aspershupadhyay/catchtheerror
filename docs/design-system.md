# Design system: type, space and cards

The rules every page follows. The tokens live in `styles/globals.css`, and `tests/unit/design-rules.test.ts` fails the
build when a page breaks the type rules, so they can't drift.

## Type

One family, three cuts: **Geist** for everything you read, **Geist Mono** for labels, code and numbers, and
**Geist Pixel** for one accent word on the home page.

| Token | Size | Line height | Use |
| --- | --- | --- | --- |
| `text-2xs` | 11px | 1.4 | mono labels in caps |
| `text-xs` | 12px | 1.5 | meta, footnotes |
| `text-code` | 13px | 1.5 | inline code, chips |
| `text-sm` | 14px | 1.55 | secondary text, card bodies |
| `text-ui` | 15px | 1.45 | buttons, menus, list items |
| `text-base` | 16px | 1.6 | body |
| `text-read` | 16–17px | 1.7 | lesson prose |
| `text-lede` | 16–18px | 1.6 | the paragraph under a title |
| `text-lg` | 18px | 1.4 | card titles, `h3` |
| `text-xl` | 20px | 1.3 | feature card titles |
| `text-2xl` | 24px | 1.2 | numbers in panels |
| `text-3xl` | 30px | 1.1 | lab readouts |
| `text-h2` | 21–26px | 1.25 | section heads inside a page |
| `text-display` | 26–36px | 1.12 | section titles on landing pages |
| `text-h1` | 30–42px | 1.1 | the one title on every page |
| `text-hero` | 36–62px | 1.04 | the home headline only |

**Rules**

1. **Only tokens.** No `text-[17px]` and no one-off `clamp()`. If a size is missing, the scale is wrong: change the
   scale, not the page. Drawings (lesson covers, course art, the home desk) are exempt because they scale as pictures.
2. **One `h1` per page, always `text-h1`.** `text-hero` is only for the home headline.
3. **Weights: 400 to read, 500 for UI and titles, 540 (`font-head`) for headings, 600 only for `<strong>`.** No
   `font-semibold` or `font-bold` in markup: heavy type everywhere means nothing stands out.
4. **Line length 50–75 characters.** Prose stops at 640px (about 70 characters of Geist at 17px). Headings get a
   `max-w-[20ch]`-style limit so they break in sensible places.
5. **Line height falls as size rises:** 1.6–1.7 for text, 1.25 for subheads, 1.04–1.12 for display.
6. **Tracking tightens as size rises:** -0.01em for UI text, -0.026em for headings, -0.036em for the hero. Labels in caps
   get +0.09em.

**Why these numbers**

- Body text between 16 and 18px with a line height near 1.5 reads best on screens, and around 1.6–1.7 for long reading.
  ([UX Planet](https://uxplanet.org/typographical-dilemmas-the-experiment-on-positive-online-reading-experience-78e2f1897109),
  [Smashing Magazine](https://www.smashingmagazine.com/2013/05/17/typographic-design-patterns-practices-case-study-2013/))
- 50–75 characters per line is the readable measure; WCAG asks for no more than 80.
  ([Baymard Institute](https://baymard.com/blog/line-length-readability))
- Interfaces use a smaller ratio between steps (about 1.2) than editorial pages, because the type is dense and functional.
  Oversized headings in an interface pull attention away from the task.
  ([Figma type scale](https://www.figma.com/type-scale-generator/), [Design Project](https://designproject.io/md/resources/guides/create-ui-type-scale.md),
  [Harvard design system](https://designsystem.harvardsites.harvard.edu/news/2025/05/typographic-scale))
- Large headings need tighter line height (1.1–1.2) and negative tracking, or they look loose.
  ([Hypertype](https://sceboucher.github.io/hypertype/type-systems/))

## Space

A 4px grid: every margin, padding and gap is a multiple of 4 (Tailwind's `1` = 4px).

| Gap | Use |
| --- | --- |
| 4–8px | inside a control: icon to label, label to value |
| 12–16px | between items in a group, card padding on phones |
| 20–24px | card padding, between cards |
| 32–48px | between groups inside a section |
| `section` (64–112px) | between sections |

The page is 1240px wide with a fluid gutter (18–48px). Lesson and course pages use the 1440px workspace with a 256px rail.

## Cards

Cards hold information; they shouldn't compete with the page title.

- **Title:** `text-lg` (18px) at 500, or `text-xl` for the one feature card in a row. Never bigger than the section title.
- **Body:** `text-sm`, `text-ink-2`.
- **Numbers or step markers:** `text-2xl` mono at most, in a muted colour.
- **Surface:** `bg-sheet`, a hairline `ring-1 ring-line`, `rounded-lg`. A shadow only when the card can be picked up
  (hover) or floats over something.
- **Colour fills** (the course tones) are for covers and one highlight per section, not every card.
- **Size:** a card is as tall as its content. No fixed tall heights to make a grid look full.
