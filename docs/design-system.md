# Design system: a white page and a pen

The rules every page follows. The tokens live in `styles/globals.css`, the pens in `styles/draw.css`, and
`tests/unit/design-rules.test.ts` fails the build when a page breaks the rules, so they can't drift. The Studio (`/admin`)
keeps its own quiet values for the same tokens in `styles/studio.css`.

## The idea

A very good teacher, a clean whiteboard and a pen. The page is white and nearly empty, titles are set in a pixel face that
says “machine”, the text is a serif drawn for reading, and everything that needs showing is sketched by hand, straight on the
page. The red is the pen that catches mistakes: it's in the logo, under where you are, and nowhere it doesn't mean something.

## The drawings

`lib/draw.ts` is the pen, and `lib/pad.ts` puts it on a sheet. A stroke goes over itself twice, bows a little and overshoots its ends; a fill is hatching. It's how
Excalidraw draws (the method is rough.js), in a tenth of the code, and it returns plain SVG paths, so a chart costs the
browser nothing. The wobble is seeded: the same drawing is the same on the server and in the browser, and a line doesn't
shiver when you move a slider. `curve()` stays within about a pixel of the data; the others can stray further.

In a drawing with many of the same thing, the first six of each kind of shape are drawn afresh and the later ones repeat their moves
(`again` in `lib/pad.ts`). Strokes that repeat compress to almost nothing, which is what keeps a jar of beans or a histogram light. A
lesson may weigh 100 KB as it's sent (`tests/e2e/fast.spec.ts`): what makes one heavy is hundreds of shapes of different sizes.
A line through more than 16 points is drawn in one go and keeps its corners, because it's data. A shape with more than 16 corners is the
outline of something real, so they're rounded.

| What | Where |
| --- | --- |
| A lesson's drawings | `content/drawings/<slug>.json`: lists of instructions, drawn by `lib/drawings/spec.ts`, checked by `lib/drawings/check.ts`, shown by `components/mdx/kit/Drawing.tsx`. `hero` is under the title, `card` is on the cards (`components/site/Peek.tsx`, from `/pictures/<slug>.svg`) and on share images |
| The picture of a lesson that hasn't been rebuilt | `lib/pictures/`, in code. It goes when the lesson gets drawings |
| A course's picture, a part's picture | `lib/sketches.ts`, drawn by `components/Sketch.tsx` and, on share images, `lib/og.tsx` |
| Charts, tables | `components/mdx/kit/Charts.tsx`, drawn when the site is built |
| Lines on axes, for charts and tools | `components/mdx/kit/Plot.tsx` |
| Tools you can move | `components/mdx/kit/tools/`, `Motion.tsx`, `Interactive.tsx` |
| The next word on the home page | `components/site/NextWord.tsx`; its words are GPT-2's, measured by `scripts/next-word.py` |
| Hatching, a line and an arrowhead for CSS | `public/draw/`, made by `scripts/draw-textures.mjs` |

**The template** is `Fig` (`components/mdx/kit/Fig.tsx`): a name in handwriting, the drawing, and what to notice in a caption
under it. No box. `credit` is a small line for whose picture or numbers they are. Charts and tools go in one. A lesson's drawings
don't: they say everything themselves.

- Pens: ink, soft grey, blue, red, green, orange, violet (`data-pen`). Blue is the thing to look at, soft is what to compare it
  with. More than three pens in one drawing is too many.
- A note points at its spot with an arrow (`PointAt`). A key only when there's more than one line.
- Words are at least 15px and never rotated. A label sits on the page's own colour where a line runs behind it.
- Drawings ink themselves in as they scroll into view, in CSS, and are simply there for anybody who asks for less motion.
- Every chart carries its numbers as a table for screen readers.

## Colour

| Token | Light | Dark | Means |
| --- | --- | --- | --- |
| `desk`, `sheet` | `#fefefd` | `#151514`, `#1b1b19` | the page, and anything on it |
| `sheet-2` | `#f6f5f2` | `#1f1f1d` | code |
| `ink`, `ink-2`, `muted` | near-black to grey | cream to grey | titles, text, second thoughts. All pass 4.5:1 |
| `line`, `line-2` | pale greys | dark greys | a rule, a dotted leader |
| `red`, `pen` | `#d9281c`, `#bd2418` | brighter | a mistake, or where you are |
| `sticky` | `#ffe272` | `#6a5a10` | the marker: the one thing picked out |

**Course colours** (`tone`) come from one OKLCH formula in `lib/color.ts`. They colour a course's book in the Studio.

## Type

Two voices, and a pen. **Departure Mono**, a pixel monospace, says what something is: page titles, section heads, code.
**Newsreader**, a serif with optical sizes, says everything else, the smaller heads included. `h1` and `h2` are Departure
without being asked; an `h3` that names a course takes it in `styles/library.css`. Only Newsreader's upright file is
preloaded; its italic loads only on a page that sets italic text. **Excalifont** is the handwriting in drawings (`--font-hand`), Excalidraw's own
and free to use (`public/fonts/EXCALIFONT-LICENSE.txt`); it loads with the first drawing and is never used outside one.

| Token | Desktop | Phone | Face | Use |
| --- | --- | --- | --- | --- |
| `text-hero` | 44px | 33px | Departure | the home page's one line |
| `text-h1` | 33px | 27.5px | Departure | one for each page |
| `text-display`, `text-h2` | 22px | 22px | Departure | a section of a page |
| `text-xl` | 20px | 21px | Newsreader | smaller heads |
| `text-lede`, `text-lg` | 18px | 19px | Newsreader | under a title |
| `text-base`, `text-read` | 16px | 17px | Newsreader | body, buttons |
| `text-ui`, `text-sm` | 15px | 16px | Newsreader | menus, lists, secondary text |
| `text-xs`, `text-code` | 14px | 14px | Newsreader, Departure | notes under figures, code |
| `text-2xs` | 13px | 13px | Newsreader | chart labels. Nothing is smaller |

The desktop sizes are four fifths of what they first were: the owner wants the site to look the way it does with the browser zoomed out to
80%, with room round everything. A phone keeps bigger text, because it's held, not looked at from a chair. A browser test
(`layout.spec.ts`) fails if any page has a size that isn't in this table.

**Reading a lesson** (`styles/reader.css`, inside `.rd`): one face, Newsreader, and **one number**. Pick the size of the text for the
screen, and everything else is so many times that. The proportions are measured from the article our lessons are modelled on.

| Screen | Phone | Tablet | From 1180px | From 1600px | From 1920px | From 2400px |
| --- | --- | --- | --- | --- | --- | --- |
| Text (`--rd-fs`) | 17px | 16px | 15px | 16px | 17px | 18px |

| What | Times the text | On a laptop |
| --- | --- | --- |
| Title, regular | 2.5 (2.2 on a phone) | 38px |
| Section head, semibold | 1.5 (1.4 on a phone) | 23px |
| Head inside a section | 1.2 | 18px |
| The line under the title | 1.1 | 17px |
| The lessons in the list on the left | 0.9 | 13.5px |
| Departure on either side and in the bar (`--rd-mono`), in capitals | its own steps: 12, 13 and 14px | 12px |
| Labels, the words at the end | 0.9 | 14px |
| A line (`--rd-line`) | 1.7 | 26px |
| The column (`--rd-col`) | 38, which is 80 letters or so (34 on a tablet) | 570px |
| The plate, the big picture at the top (`--rd-plate`) | 50, or all the room there is | 750px |
| The sheet all of it is on (`--rd-sheet`) | 57 | 855px, three fifths of the window |

Drawings and code are 2.4 times the text wider than the column on each side where there's room, so 64 letters of code fit on a line.

Every space is so many lines: just under one between paragraphs, one and a half round a picture, two and a half over a heading and half a
line under it, so a heading belongs to what follows it. The title, the line under it and the plate are centred over the column. The
text itself starts at the left. The reader's own larger text makes all of it bigger together. Code stays in Departure, and words in
drawings in Excalifont.

**How a title's size is worked out** (everywhere else)

1. Departure is drawn on a grid of 11 dots, so it's sharp at 11, 22, 33, 44 and 55, and soft in between. Titles only use
   those. A phone's screen has two or three dots to the pixel, so there a half step (27.5) is sharp as well.
2. Take the biggest step that still gets about 20 letters on a line of the column it's in. A letter is 7 of the 11 dots
   wide, so `size = column / 20 / (7 / 11)`: a 600px column gives 44, a phone's 350px gives 27.5.
3. A line is 13 dots tall (14 for section heads), so every line lands on the grid too. No tracking: it would knock
   letters off it.
4. Nothing slides with the window. A size changes once, at 800px, where the layout does.

**Rules**

1. **Only tokens.** No `text-[17px]` and no `clamp()` for a font size.
2. **One `h1` for each page.** It shares the first screen with one picture and one button, and takes no more than a third
   of the screen's height.
3. **Weights:** 400 to read, 500 inside lesson tools, 600 (`font-head`) for Newsreader's heads, buttons and names.
   Departure has one weight; never let a browser fake another.
4. **50 to 80 characters a line.**
5. **No labels over headings, and capitals in one place only:** the names in Departure round a lesson (its parts, the bar, the ruler). A
   heading is a sentence that says something.

**Why these numbers**

- Body text near 16px with a line height near 1.5 to 1.7 reads well on screens.
  ([UX Planet](https://uxplanet.org/typographical-dilemmas-the-experiment-on-positive-online-reading-experience-78e2f1897109),
  [Smashing Magazine](https://www.smashingmagazine.com/2013/05/17/typographic-design-patterns-practices-case-study-2013/))
  A lesson on a laptop is a step under that, because it's one of three things on the screen; `Ab` makes it 18px.
- 50–75 characters per line is the readable measure; WCAG asks for no more than 80.
  ([Baymard Institute](https://baymard.com/blog/line-length-readability))
- Interfaces use a smaller ratio between steps (about 1.2) than editorial pages, because the type is dense and functional.
  Oversized headings in an interface pull attention away from the task.
  ([Figma type scale](https://www.figma.com/type-scale-generator/), [Design Project](https://designproject.io/md/resources/guides/create-ui-type-scale.md),
  [Harvard design system](https://designsystem.harvardsites.harvard.edu/news/2025/05/typographic-scale))
- Pixel type has to land on whole screen pixels, or every edge is a grey blur. ([Departure Mono](https://departuremono.com))

## Space and shape

- Every page is a column 1080px wide in the middle of the window (`--column`), with a gutter of 18 to 64px once the window is
  narrower than that. The logo, the title and the footer all start on its left edge.
- Sections are 64 to 112px apart, and a thing is always closer to what it belongs with than to anything else.
- No bands of colour, no boxes, no shadows. Where something has to end, a 1px line.
- A drawn box has four different corners (`--wob`). Buttons on the page have plain 8px ones.

## Buttons, fields and links

- **One big button on a screen** (`.go`): ink, with the page's colour for its words. Anything else you can press is an underlined
  word.
- **A field you type in is plain,** with an ink line that thickens when you're in it. No label floating inside, no glowing ring.
- **Links in text are underlined** in grey, and the line turns red under the mouse. A menu item has a red line under it when you're
  there.
- Everything you can tap is at least 44px tall, apart from links inside a sentence.

## The pages

- **Home** (`app/(site)/page.tsx`): one line, one button, a sentence you can write the way a chatbot does, and every part of the
  course with its drawing. The button carries on from where you stopped.
- **Courses** (`/learn`): what's ready, what's planned, and which to take for what.
- **A course** (`app/(site)/learn/[course]/page.tsx`): its name, one line, the button, and its contents. A part has a number (`03`), its name,
  one line and how much is in it (`5 lessons · 37 min`), and its lessons are numbered by it (`03.02`). A tick stands in for the minutes on a
  lesson you've read. A part can also list lessons that live in other courses (`also` in the course's file): they come after its own, say
  which course they're from, lead to their own address, and aren't counted in the course's total.
- **A lesson** (`app/(reader)/…/page.tsx`): the part it's in, the title, one line, its picture, and then the lesson. It ends with
  its own words explained, the next lesson, and who to tell about a mistake.
- **Glossary, About, Logo, 404** (`app/(site)/`, `app/global-not-found.tsx`): a word or a promise on the left, what it means on the right.

## Papers

- **Two lists, one menu item.** `/papers` is research papers, the new ones grouped by field; `/papers/daily` is one paper a day,
  explained by us.
- **A card** (`components/papers/PaperCard.tsx`) is made like the card that comes up over a contents list: the year or day at the top
  with a save button, the paper's own first sheet, its name, and who wrote it and where from. The sheet (`lib/paper-sheet.ts`) is drawn,
  not a screenshot: the title, one drawing and the first lines of the summary. A paper on the shelf brings its own drawing
  (`content/papers/shelf.json`); a new one gets the drawing for what it's about (`content/papers/art.json`).
- **Where papers come from.** `scripts/papers.mjs` asks Hugging Face which papers were talked about and arXiv for their titles and
  summaries, and writes `content/papers/feed.json`. The deploy runs it once a day; if either doesn't answer, the list stays as it was.
- **The reader** (`/papers/read?id=…`) shows any arXiv paper on our page, in the lesson page's own frame and type: the other papers of
  its field on the left, the ruler on the right, reading mode, the settings, and pictures that open. The paper is made safe element by
  element from a list of what's allowed (`lib/paper-html.ts`), then set out again the way a lesson is (`lib/paper-shape.ts`): one run of
  headings, paragraphs, figures, tables and lists. Names become one short line, the title page as printed waits behind a fold, and
  acknowledgements, footnotes, references and appendices close up. A reader can put citations, footnotes, references and the appendix away, and
  that's remembered. Links are blue, and a link inside the paper says where it goes before it's pressed, with a way back after. A paper
  without a web version is shown from its PDF (`PdfPages.tsx`).
- **Every paper is laid out differently.** A fix goes in `paper-shape.ts` as a rule about a kind of thing, never about one paper.
  Check it on many papers at once, at phone and desktop widths, looking for anything wider than the page or squeezed to a letter a line.
- **We keep no copy of anybody's paper.** The reader's browser fetches it from arXiv, the authors and a link to the original stay at
  the top, and its licence is named at the end. A paper once fetched is kept in that browser (`lib/paper-cache.ts`), so it opens at once
  the next time.
- **The notebook** (`components/reader/Notes.tsx`) is the reader's own: select words, mark them in one of four colours, write beside a
  mark, take the lot away as a file. It all stays in `localStorage` (`lib/paper-store.ts`), and `/privacy` says so.
- **A daily paper** is a folder, `content/papers/daily/<date>-<slug>/`, with `paper.json` (the words, drawings and sources, `seo` and
  `description` for search results, and `lessons`, ours on the ideas in it, which the page links to). Add it to
  `lib/explained.ts`, then `npm run build && node scripts/explained.mjs && npm run build`: that writes the folder's `README.md` and
  `explained.pdf`, which are what **Download PDF** and **GitHub** give. It's the one place the site lists sources. It's read on the same
  lesson frame as a paper (`components/papers/DailyReader.tsx`), with the same notebook.

## The lesson page

`components/reader/`. Three things share a wide window (from 1180px), and the lesson is exactly in the middle of it. The proportions
are measured from the article our lessons are modelled on, in a window 1440px wide at 100% zoom:

| Left edge | Middle | Right edge |
| --- | --- | --- |
| the site's name, and every part of the course with its lessons | a white sheet with the lesson, and a slim bar over it | the ruler |

The page behind the sheet (`--color-table`) is a hair darker than it. The bar starts 81px down, over the sheet, and holds on to the top of
the window once the sheet goes under it. Under 1180px there's no room for sides: the course is a drawer, the section names come up when
you point at the ruler, and on a phone they're in a dock where a thumb is.

- **The course** (`components/learn/Curriculum.tsx`, `lib/rail.ts`): a number and a name in capitals for each part, its lessons under it with a
  dot, and the one you're on in red. **Nothing else goes there:** no course title, ticks, counts, minutes, lines, arrows or links to the
  rest of the site. It fades out at the bottom, and it opens where you are.
- **The bar**: the lessons before and after, where you are, and one button for the settings.
- **The ruler** (`components/reader/Ruler.tsx`): ticks, a red mark, and how far you are as a number. Point at it and the section names come in
  beside their ticks, one after another from the top down; leave, and they go from the bottom up. `--in` and `--out` are each one's wait.
- **Reading mode** takes both sides away and moves nothing. The same button, or Escape, brings them back.
- **Every picture opens** (`components/reader/Lightbox.tsx`): a drawing, a photo, a chart. It grows out of its place onto a sheet five sixths
  of the window wide, the rest of the page blurs, and `fig. 3 - ` and its sentence are typed under it. A drawing's sentence is its
  `say`; a chart's is its caption. A chart is laid out at the size it has on the page and then scaled in one piece, so nothing in it changes place. One you can play with moves to the sheet itself and keeps working, and goes back the way you left
  it. Press its drawing, or the corner. Escape, Exit or a click outside closes it. With less motion asked for, it's all just there.
- **The cards** (`components/site/Peek.tsx`), here and on the course page: `WAIT` is how long you rest on a lesson before the first
  one, `GRACE` how long you can take between two lessons before it waits again. For a mouse only.
- **A lesson's drawings** have two layouts, 720 and 360 across, and the page shows the one that fits. They reach a little past the text
  where there's room.
- **The settings** (the gear): reading mode, sound, text size, light or dark, search. Remembered in the browser. The text size is under the
  key `text`. **If the scale of the page changes, change the key:** somebody who once chose larger text would otherwise get the new page
  a fifth too big, and think that's how it looks. That's happened.
- **Sound** (`components/reader/sound.ts`): a felt mallet on wood, very quiet, only when something in a drawing is tapped, a menu
  opens or a setting changes. Taps walk round a five-note scale, so any two sound right together. A picture pops upwards (330 to 880 Hz)
  as it opens and downwards, lower (520 to 175 Hz), as it closes. A test fails if a scroll ever makes a sound.

## The lesson kit

What a lesson can hold is in `BLOCKS` (`lib/lesson-rules.ts`), each with when to use it and an example to copy. The Studio, the
MCP server and the build all read that list. What it can't hold any more is in `RETIRED`: opening stories, guess boxes, key
ideas, stamped myths, quizzes, source lists. `Try` is the only question left: a problem with its answer worked out. The tests fail if one comes back.

A new block needs four things: a component on `Fig`, an entry in `BLOCKS`, a line in `mdx-components.tsx`, and how it reads as
plain text in `SAY` (`lib/markdown.ts`).

## Code that runs

A Python box gets a **Run** button if it really runs in a browser. Nobody marks it: `scripts/runs.mjs` runs every box in the lessons in the
same Python (Pyodide), compares what it prints with the lesson, and writes the ones that agree to `content/runs.json`. It's part of
every build and only tests what has changed. `--all` tests everything, which a new version of Pyodide needs; `--why` says what's wrong
with the rest (most need PyTorch, which browsers don't have).

- **On the reader's own machine.** Nothing runs on ours: Python is a set of plain files in `public/python/`, which the build fills, and those
  cost nothing to serve. A page has a small button until somebody presses it.
- **Up in about half a second.** Starting Python takes a computer two seconds, so `scripts/runs.mjs` starts it once, while the site is built, and
  puts its memory in a file (`asleep-….gz`, 6 MB). The browser wakes that up. On a slow line the file isn't worth waiting for, so Python is
  started the long way and the file is kept for the next time. A mouse resting on a program gets it going before the press, and so does
  having run one before; a finger scrolling by doesn't, and nor does a browser that's asked to save data.
- **In a thread of its own** (`public/python/worker.mjs`), so the page never stands still and Stop always works. The thread may load that
  Python and `/lessons/`, and nothing else (`scripts/files.mjs`). What a reader types never leaves their browser.
- **The box stays where it is.** The code can be typed in after the first press, in the same letters at the same size, and the real output
  takes the place of the lesson's. A box that needs what the ones above it leave behind gets them run first, quietly.
- Tab moves the code in, Enter keeps it in, Ctrl or Cmd with Enter runs it, and Escape lets the keyboard out.

## Exercises that check themselves

If there's a bold number in an exercise's worked answer that isn't in the question, a reader can type theirs and be told if it's right
(`components/mdx/kit/Try.tsx`, `lib/check-answer.ts`). The right number is read from the answer on the page, so nobody writes it down twice, and
it's all in the browser. Rounding, units, `0.87` for `87%` and `3/4` are fine; a wrong sign or a point in the wrong place gets a hint. Write
`<Answer words>` if a bold number isn't what's being asked for.

## Being found

- **One address:** `www` sends people to catchtheerror.com with a Worker that has no code (`wrangler.www.jsonc`), so search engines see one site.

- **Search engines:** every page has its own title, description and address, in search and when it's shared: a plain page gets all of it from
  `pageHead` in `lib/seo.ts`, and `tests/e2e/pages.spec.ts` checks every page. A course, a lesson and a daily paper have a sharing picture of their own.
  The structured data
  (`lib/seo.ts`) says what each page is: a course with its outcomes, a lesson with its question, answer and dates, a
  glossary term, a daily paper as our article about somebody else's paper, with their names. It only says what the page shows.
- **Everything we publish is in every list:** the sitemap, the feed, the search box and `/llms.txt` have the lessons and the daily papers.
  `/papers/read` is left out on purpose, because the papers it shows are arXiv's.
- **Copies point home:** a paper's PDF and Markdown, and a lesson's Markdown, name the page as the one to list (`public/_headers`).
- **Links go straight there:** a link in a lesson to an address that has moved fails a test. Send it to where the lesson is now.
- **AI assistants:** `/llms.txt` is a map of the library, `/llms-full.txt` is all of it, and every lesson is Markdown at
  `<its address>.md`, linked from the page. A daily paper is too. `app/robots.ts` lets them in.
- **Soon after a change:** a deploy tells the engines that use IndexNow which pages changed (`scripts/indexnow.mjs`).

## Counting visits

Cloudflare Web Analytics counts visits: which page, from where, which country and what kind of device, with no cookies. There's nothing to
install, because Cloudflare adds its script to each page as it's sent; `scripts/csp.mjs` is what allows it, on public pages and not in the
Studio. It's free and doesn't run our Worker. The numbers are in the Cloudflare dashboard, under Web Analytics. Whatever is counted has to be
on `/privacy`, so change that page first if this ever changes.

## Links and downloads

- **Links:** import `Link` from `components/SmartLink.tsx`, not `next/link`. It's an ordinary link, and `components/navigator.ts` turns a press on it
  into a page change in place: nothing is loaded again, the list beside a lesson stands still, and Python stays up. Everything a page change
  needs is in one file beside the page, `<page>.page.json`, which `scripts/files.mjs` writes from Next's data and the drawings (`lib/once.ts`). It's
  fetched when somebody points at a link, touches it or tabs to it, and right away for the link most people press next (`data-soon`). If the
  file doesn't come, or the site has changed since, the page is loaded the ordinary way.
- **From code:** `goTo("/learn")` from `components/navigator.ts`. Something that has to be tidied up before the page goes listens for `cte:leave`.
- **Italics** cost a font of their own (21KB). The home page uses none; a browser test checks it.
- **The game** loads after the page's words, and only on the pages that play it.
- **The home page's sharing picture** is a photograph of the real first screen: `node scripts/og-home.mjs`.
- **Raised digits** (e⁷⁰⁹, pⁿ) are typed as they are and set as superscripts by `lib/mdx/raised.mjs`, because Newsreader
  only draws ¹ ² ³.
