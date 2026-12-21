# Design system: type, space and cards

The rules every page follows. The tokens live in `styles/globals.css`, and `tests/unit/design-rules.test.ts` fails the
build when a page breaks the type rules, so they can't drift.

## Type

Two voices, on every page, the pairing the lesson reader set: **Newsreader**, a serif with optical sizes, for
everything you read (titles, interface, lessons), and **Departure Mono**, a pixel monospace built on the same square
unit as our tiles, for labels, code, counts and the spines of the books on the home page. Newsreader is drawn smaller than
a sans, so body and lesson text share one size, 17px. Only Newsreader's upright file is preloaded; its italic loads
only on a page that sets italic text (`app/fonts.ts`).

| Token | Size | Line height | Use |
| --- | --- | --- | --- |
| `text-2xs` | 11px | 1.4 | mono labels in caps |
| `text-xs` | 12px | 1.5 | meta, footnotes |
| `text-code` | 13px | 1.5 | inline code, chips |
| `text-sm` | 15px | 1.55 | secondary text, card bodies |
| `text-ui` | 16px | 1.45 | buttons, menus, list items |
| `text-base` | 17px | 1.65 | body |
| `text-read` | 17px | 1.7 | lesson prose (the reader's default) |
| `text-lede` | 17–19px | 1.6 | the paragraph under a title |
| `text-lg` | 19px | 1.4 | card titles, `h3` |
| `text-xl` | 20px | 1.3 | feature card titles |
| `text-2xl` | 24px | 1.2 | numbers in panels |
| `text-3xl` | 30px | 1.1 | lab readouts |
| `text-h2` | 21–26px | 1.25 | section heads inside a page |
| `text-display` | 26–36px | 1.12 | section titles on landing pages |
| `text-h1` | 30–42px | 1.1 | the one title on every page |
| `text-hero` | 36–62px | 1.04 | the home headline only |

**Rules**

1. **Only tokens.** No `text-[17px]` and no one-off `clamp()`. If a size is missing, the scale is wrong: change the
   scale, not the page. Drawings (lesson covers, course art, the word you cut on the home page) are exempt because they scale as pictures.
2. **One `h1` per page, always `text-h1`.** `text-hero` is only for the home headline.
3. **Weights: 400 to read, 500 for UI and titles, 450 (`font-head`) for headings (a serif leads with less weight), 600 only for `<strong>`.** No
   `font-semibold` or `font-bold` in markup: heavy type everywhere means nothing stands out.
4. **Line length 50–75 characters.** Prose stops at 640px (about 66 characters of Newsreader at 17px). Headings get a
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

## Colour

Every colour is written in **OKLCH**: lightness (0–1), chroma (how much colour) and hue (an angle on the colour
wheel). OKLCH is perceptual: the same change in lightness looks like the same change to the eye, whatever the hue.
That's what lets one formula give every course the same visual weight, which hex values or HSL can't.

**Neutrals** share one warm hue (85) with almost no chroma (0.003–0.012), in light and dark mode, so the page reads
as paper and the dark mode as warm charcoal, never blue-grey. Text steps: ink L 0.22, body L 0.35, muted L 0.52.

**Course colours.** Each course owns one hue, chosen for what it should feel like:

| Course | Hue | Why |
| --- | --- | --- |
| How the web works | 90, yellow | optimism and beginnings: where everyone starts |
| AI from the ground up | 248, blue | calm, trust, thinking |
| Git without fear | 150, green | safety and growth: nothing is lost |
| Security for builders | 32, coral | caution, from the brand red's own family |
| System design | 298, violet | depth and structure |
| Labs | 58, orange | energy, hands-on |

**The shade formula.** Every shade of a hue is `oklch(L + dL·w, C·k, H + shift)`:

| Role | L | C | Use |
| --- | --- | --- | --- |
| `wash` | 0.965 | 0.020 | a tint behind a section |
| `card` | 0.920 | 0.042 | a card or hero in the course colour (dark mode: L 0.30, C 0.045) |
| `cover` | 0.830 | 0.085 | the book, a colour field: the course's own colour |
| `edge` | 0.750 | 0.090 | spine, tab, a rule on the colour |
| `vivid` | 0.620 | 0.150 | graphics that have to pop |
| `deep` | 0.335 | 0.080 | ink on the colour (hue shifted −6°, as pigment darkens) |

`dL` and `k` correct for the eye. Yellow is naturally light, so its shades sit higher (dL +0.055) and carry more
chroma (k 1.35); blue and green look loud early, so they get less (k 0.72–0.78). Without this, yellow turns khaki and
blue turns neon at the same numbers.

**Where it lives.** `lib/color.ts` holds the numbers (and converts to hex for the SVG covers). `styles/globals.css`
holds the same formula in CSS: set `--h`, `--dl` and `--k` on an element with `toneVars()` and use `bg-tone-card`,
`bg-tone-cover`, `text-tone-deep`, `text-tone-ink` and friends; the surfaces flip for dark mode, the colour itself
doesn't. `/brand` shows the whole ladder.

**Rules**

1. **Big surfaces that hold a book use `card`; small fields and chips use `cover`.** A book on its own colour
   disappears; on the lighter card shade it stands out (the tests check the gap).
2. **One red thing.** Brand red (`#e5372a`, hue 29) marks the one thing to look at: the error, the answer, the step
   where it breaks. Every cover has exactly one red element.
3. **Text on colour:** ink on `card` and chalk on dark `card` are always 4.5:1 or better; `deep` on `cover` is 7:1 or
   better (tested for every hue). Small text on a coloured surface never drops below 75% opacity; on the dark
   surfaces, chalk text never drops below 55%.
4. **Saturation is earned.** Surfaces are low-chroma; only `vivid` and red graphics are loud, and only small.

## Book covers

Every course and written lesson has a book, generated at build time by `lib/covers.ts` into `/covers/<key>.svg`:
a notebook with a cloth spine, page block, index tab and elastic band, transparent around the edges. The art is a
diagram of the subject's one idea, printed as **halftone** (dots that grow where the ink is heavy, like a risograph)
in the course's `deep` shade, under a layer of paper grain, with one red element. The title is set in HTML on top
(`components/Cover.tsx`), in Departure Mono, multiplied into the cover like ink. A new lesson gets its book by adding an
art function to `ARTS` in `lib/covers.ts`; the studio flags any lesson without one.

## Contents

Courses and the library are laid out like the contents page of a book, not as a grid of cards. Order is the only
structure: parts in reading order, lessons in reading order. Nothing is grouped by level or type.

- **A row:** the title, a dotted leader that fills the rest of the title's last line, then minutes or PLANNED at the
  right edge. No lesson numbers, and every row has the same size and weight, written or planned. Titles are never
  cut: they step down a size as the columns narrow (`toc-title-sm`, `toc-title-ui`), and a title that still doesn't
  fit wraps into balanced lines with the leader on the last one (`components/learn/TocLine.tsx`).
- **Peek (mouse only):** pointing at a row washes the rest of the page out, keeps the row sharp with its title
  underlined in the course's vivid shade, and pops the lesson's picture up beside it: the lesson's art (or the
  course's book while the lesson is planned) with its title and code inside the picture. Moving to another row fades
  the picture out and pops the next one in. Touch and keyboard readers get the plain list.
- **The course page:** a line drops from the bottom of the book. On wide screens (1024px and up) it splits across
  the parts, which sit side by side; below that it turns down a single rail on the left. The lit line, in the
  course's vivid shade (never red), is the reader's path: from the book to the first lesson, or to whichever lesson
  they point at or focus. **List · Map** switches the view; `#map` links to the map.
  - **List:** titles only.
  - **Map:** every row is a card with its lesson's book (a dashed outline while the lesson is planned). The card you
    point at or focus takes the course's card colour. Titles only here too: no question opens.
- **No brief:** course pages have no "who it's for", "before you start" or "by the end you can" boxes, and lessons
  have no outcomes list. Readers know what they came for.
- **The library:** every course, part and lesson flows through 1, 2 or 3 columns (from 768px and 1024px), with the
  same **List · Map** switch as a course page (`#map` links to the map; cards come from
  `components/learn/TocCard.tsx`). A part never splits across columns, and a course's title always stays with its
  first part. It grows by getting longer, never by changing shape. A shelf of the books above it jumps to each
  course; on phones it scrolls sideways.
- **Hover colour:** a row's title turns the course's deep shade (its cover shade in dark mode), so it matches the book.
- **Facts:** a few numbers set like a colophon, label, leader, value, in mono (`components/learn/Facts.tsx`).

`components/learn/CourseContents.tsx` and `components/learn/LibraryContents.tsx` hold both views.

## Menu, footer and reading page

They use the same contents language: mono labels, dotted leaders, tiles as bullets, the course's colour for the lit line.

- **Menu bar:** Courses, Glossary and About in mono capitals, each with its live count; the current page is underlined
  in red. Courses opens a panel listing every course with its colour and how much of it is written (hover with a mouse,
  or the arrow button by keyboard; Escape closes it). On a lesson the menu turns into a path, Courses / course /
  lesson, and a line in the course's vivid shade fills along its bottom edge as you read.
- **Phone menu:** a page of contents: search, the three sections with leaders and counts, every course, a Light · Dark ·
  Auto switch, then Start lesson and the channels.
- **Reading page:** the course's contents in miniature on the left (the lit line runs down to the lesson you're on,
  ticks mark what you've read), then the lesson's facts, the question set as a figure in the course's colour, numbered
  section headings, "On this page" as a rail, and an end card that leads to the next lesson. The bottom bar is slim:
  the course's tiles, Mark as read and Next.
- **Footer:** light, not black. A sign-off, four plain lists (courses, library, house, channels), the legal line, and the
  name as wide as the page, its mistake corrected in red.

All copy and links for these come from `lib/site.ts`; all counts from `lib/nav.ts`.

## The home page

Its words are `content/home.json`; its look is `styles/home.css`; the parts are in `components/home/`.

- **Do it, then see it.** Each section asks for a guess first (draw a line, cut a word, hire an AI), then shows what
  really happens. Results are things you watch, not sentences about them: the trip runs step by step until it breaks.
- **Natural words.** Say what happened, with the detail ("It booked the room for last March"). No mottos.
- **The red pen** is the only accent: a strike, a correction written above, a cut.
- **The chart** (`paper.ts`) is a plain canvas that reads the site's colour variables, so it follows the theme. Every
  number is worked out from the data; the random trips really are random. Reduced motion skips to the result.
- **The name box** is plainly a field: paper, a hairline edge, a label above, a note below. Focus darkens the edge and
  shows a red caret. Nothing glows. Its word list (700KB) loads only when the box is used, and names stay in the browser.
- **The pile of books** is the course plan: the first part at the bottom, a dot per lesson, in colour once there's
  something to read and in pencil until then.

## The lesson kit

Every visual a lesson can use, in `components/mdx/kit/` and `components/mdx/Code.tsx`. The list with snippets, and
what each is for, is `BLOCKS` in `lib/lesson-rules.ts`: the Studio's editor and Claude (through the MCP server) read
the same list, so a new block shows up in both.

- **One look:** paper cards (`bg-sheet`, `shadow-paper`, `ring-line`), mono labels led by the tilted tile, the course's
  colour for the thing that matters, red only for a mistake. One dark card per page at most: the key idea.
- **Code** is a dark box in both modes. Fences take `file=` and `mark=`; ` ```output ` joins the box above; ` ```diff `
  and ` ```console ` have their own styles; `<CodeTabs>` shows one version at a time. Highlighting happens at build time.
- **Charts** (`LineChart`, `Bars`, `DataTable`) are drawn at build time. Lines are SVG stretched to the box, labels are
  HTML, so text stays at reading size on a phone. Each carries its numbers as a hidden table for screen readers.
  Placeholder numbers must be marked `example`.
- **Maths** (`Formula`, `M`) is TeX turned into MathML at build time by Temml. Only `\class{k1|k2|k3}` is trusted.
- **Checkpoints** are one-tap questions; they and `Quiz` are counted in the "On this page" rail and at the end.
- **Glossary words** (`<Term id>`) must exist in `lib/glossary.ts`, or the build stops.
- The maths behind them (scales, softmax, error-bar verdicts) is `lib/mdx/kit.ts`, tested in `tests/unit/kit.test.ts`.

## The chapter reader

Every lesson page is the chapter reader (`components/reader/`, styled by `styles/reader.css`): the lesson card, the
ruler, the margin notes and the enlarged figures keep their reference design's spacing, motion and sounds. It sits under
the site's menu bar, beside the course rail (`components/learn/Curriculum.tsx`), with no footer
(`app/(reader)/layout.tsx`). It takes the site's desk, paper, ink and workspace grid, and the course's colour as its
accent, so it reads as one with the rest of the site in both modes.

- **One bar at a time:** at the top of a lesson the site's menu bar is in charge, and the lesson's own controls sit
  inside the top of the card: the section arrows first, then where you are (two levels, course / part, never
  "Courses"), then the settings gear. Once the title has scrolled away the site's bar steps back (`html.rd-in`) and
  the lesson's reading bar takes its place: the mark, the lesson's title alone, and the same controls. There is no
  reading line in the menu bar.
- **Section arrows:** they step between the lesson's `##` sections, not between lessons. Back goes to the start of
  the section you're in, then the one before, then the top of the page; it's off at the top, and next is off in the
  last section.
- **Settings:** the gear opens three tools beside it, as icons with tooltips: reading mode (the glasses), sound, and
  Ab (default 18px or large 20px). Open, the gear becomes ×; Escape closes it.
- **The name in the bar** is set in the bar's own mono capitals, beside the mark, on every page.
- **Course rail:** set like a book's contents page, in three steps of size: the course title (Newsreader, 19px) with
  how much you've read under it, then each part's number and name (Newsreader, 15px), then the lessons (Departure Mono,
  12px), every title running along a dotted line to its minutes. Finished lessons show a tick; the one you're reading
  is in the course's colour. No italics, no boxes, and the title stays the course's name while you scroll.
- **Previews:** resting on a lesson in the rail for 950ms shows its cover beside it and softens the rest of the page.
  Moving straight on to another lesson (within 300ms) swaps the card at once; after a pause it waits again. Mouse
  only, 640px and up.
- **Reading type:** 17px by default, the site's body size, with real heading sizes (titles 38px, section headings
  22px); Ab gives 19px.
  The column stays about 66 characters wide at every size. Phones read at about 17px.
- **Data, not markup:** the rail is the course's parts and written lessons. The path at the top, the meta line
  (word count | part) and the opening figure (the lesson's cover drawing, `/covers/fig-<slug>-light|dark.svg`) all come
  from the library through `lib/reader.ts`. A new lesson needs no change to the reader.
- **Sections:** the ruler reads the lesson's `##` and `###` headings.
- **Definitions:** `<Term id>` (from the glossary) and `<Def d="…">` (this lesson only) become numbered words with
  their meaning in the margin.
- **Figures:** `<Figure caption="…">` opens full size over a blurred page (8px, as in the reference: write only `backdrop-filter`, the build adds the
  prefix; writing both made the minifier keep only the prefixed one, so Chrome showed no blur), with the caption
  wiping in.
- **Layouts:** 1024px and up (course rail | lesson | ruler), 640–1023px (the course in a drawer from either bar), under
  640px (no paper card; once you're reading, a dock at the bottom steps between sections and opens their list).
- **Saved choices:** text size (`reader-size`) and sound (`reader-mute`) are kept in the
  browser. Reaching the end of a lesson marks it read.
- **Fonts:** Newsreader and Departure Mono, self-hosted, loaded on lesson pages only.

## Links and downloads

- **Links:** import `Link` from `components/SmartLink.tsx`, not `next/link`. It loads a page on hover, focus or touch, not
  when the link scrolls into view. The menu bar is the one exception, so its pages open at once.
- **Italics** cost a 100KB font. The home page uses none; a browser test checks it.
- **Raised digits** (e⁷⁰⁹, pⁿ) are typed as they are and set as superscripts by `lib/mdx/raised.mjs`, because Newsreader
  only draws ¹ ² ³.
