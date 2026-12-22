# Design system: the country, the rock and the words

The rules every page follows. The tokens live in `styles/globals.css`, the pictures in `components/dig/`, and
`tests/unit/design-rules.test.ts` fails the build when a page breaks the rules, so they can't drift. The Studio
(`/admin`) is a workplace, not part of the country: it keeps its own quiet values for the same tokens in
`styles/studio.css`.

## The idea

You learn something by getting it wrong first and seeing why. The words say plainly that this is a place to learn; the
pictures are what make it ours. Everything on the site comes from that:

- **The AI's mistakes are dinosaurs.** A name turns into an animal by its spelling (`components/dig/dino.ts`). Real name
  parts give real features (`cera` is horns, `stego` is plates); letters that don't belong tangle the legs and eyes. So
  a visitor sees how wrong a name is before anybody explains it.
- **Every course has an animal,** and a course is a hole: it starts on the grass and goes down through layers of rock.
  Each layer is one part, and hides a skeleton with a bone for every lesson.
- **What the AI says is on a slip of paper,** slightly crooked, with a red caret under the part that's wrong. That's the
  logo's caret, used for the same reason. One component draws it everywhere (`components/dig/SlipLine.tsx`).

## The pictures

All drawn in code on plain canvas, with no library and no image files, so they're sharp at every size and have a night
version.

| Where | What draws it |
| --- | --- |
| Every page's scene: sky, sun or moon, volcano, palms, ground | `land.ts`: one palette for each scene, light and dark |
| Animals, eggs and shells | `dino.ts` |
| Skeletons | `bones.ts`: yellow is ready to dig, cream is dug up by you, faint isn't made yet |
| The game | `game.ts`: loaded after the page's words, one scene for each fix |
| The other pages' pictures | `pictures.ts` through `components/dig/Pictures.tsx` |

- Flat colour, one ink outline, halftone dots for shade. No gradients, no soft shadows, no texture photos.
- Pictures are drawn only while they're on screen, and still ones only once.
- Animals move for a few seconds, then rest, and set off again when somebody points at them, types or scrolls back
  (`clock()` in `components/dig/canvas.ts`). Nothing may move by itself for longer than five seconds: it's WCAG 2.2.2, and
  a page that's only being read should cost a phone nothing. Eyes are open when they stop.
- A herd is cut out of paper: each animal is drawn on its own sheet, the sheets slide, and one animal is redrawn per
  frame (`cutOut()` in `components/dig/pictures.ts`). The land behind is painted once per size and scheme.
- Every picture has words beside it that say the same thing, and `prefers-reduced-motion` goes straight to the result.
- Names never sit under an animal's horns, and text never depends on what's behind it.

## Colour

| Token | Light | Night | Means |
| --- | --- | --- | --- |
| `desk` | sand `#fbe6b8` | `#504966` | the ground |
| `sheet`, `paper` | `#fffaf0` | sheet darkens, `paper` never does | what the AI writes on, tools and fields |
| `ink` | `#1c1b19` | cream | words and outlines |
| `red`, `wrong` | `#d9281c` | brighter on the night ground | a mistake, or where you are. Nothing else is red |
| `sticky` | `#ffd23e` | same | ready to dig; the one sentence to keep |
| `bone` | `#fff6df` | same | dug up |
| `glow` | `#ffd45e` | same | the logo's mistake, on a ground where red wouldn't show |

**The rock** is `lib/dig/strata.ts`: fourteen colours from sand to nearly black, taken in order however many layers a
course has, and two brighter ones for side tunnels. Words on each are ink or cream, whichever reads better; the tests
hold every one to 4.5:1. The rock is the same by day and by night, because it's underground.

**Course colours** (`tone`) come from one OKLCH formula in `lib/color.ts`. On the site they tint a course's charts and
tools; in the Studio they're also its cover.

## Type

Two voices. **Departure Mono**, a pixel monospace, says what something is: page titles, section heads, code.
**Newsreader**, a serif with optical sizes, says everything else, the smaller heads included. `h1` and `h2` are Departure
without being asked; an `h3` that names a course takes it in `styles/library.css`. Only Newsreader's upright file is
preloaded; its italic loads only on a page that sets italic text.

| Token | Desktop | Phone | Face | Use |
| --- | --- | --- | --- | --- |
| `text-hero` | 55px | 33px | Departure | the home page's one line |
| `text-h1` | 44px | 27.5px | Departure | one for each page |
| `text-display` | 33px | 22px | Departure | a band, a course, a layer |
| `text-h2` | 22px | 22px | Departure | section heads, in lessons too |
| `text-xl` | 24px | 21px | Newsreader | smaller heads |
| `text-lede`, `text-lg` | 21px | 19px | Newsreader | under a title; running text on a band of colour |
| `text-read` | 20px | 19px | Newsreader | lesson prose |
| `text-base` | 19px | 19px | Newsreader | body, buttons |
| `text-ui`, `text-sm` | 17px | 17px | Newsreader | menus, lists, secondary text |
| `text-xs`, `text-code` | 15px | 15px | Newsreader, Departure | notes under figures, code |
| `text-2xs` | 14px | 14px | Newsreader | chart labels. Nothing is smaller |
| `text-slip` | 24px | 21px | Newsreader | what the AI says |

**How a title's size is worked out**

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
4. **50 to 75 characters a line.**
5. **No small capitals, no labels over headings.** A heading is a sentence that says something.

**Why these numbers**

- Body text at the size of a sans's 16 to 18px, with a line height near 1.5, reads best on screens. Newsreader is drawn
  small, so ours is 19px.
  ([UX Planet](https://uxplanet.org/typographical-dilemmas-the-experiment-on-positive-online-reading-experience-78e2f1897109),
  [Smashing Magazine](https://www.smashingmagazine.com/2013/05/17/typographic-design-patterns-practices-case-study-2013/))
- 50–75 characters per line is the readable measure; WCAG asks for no more than 80.
  ([Baymard Institute](https://baymard.com/blog/line-length-readability))
- Interfaces use a smaller ratio between steps (about 1.2) than editorial pages, because the type is dense and functional.
  Oversized headings in an interface pull attention away from the task.
  ([Figma type scale](https://www.figma.com/type-scale-generator/), [Design Project](https://designproject.io/md/resources/guides/create-ui-type-scale.md),
  [Harvard design system](https://designsystem.harvardsites.harvard.edu/news/2025/05/typographic-scale))
- Pixel type has to land on whole screen pixels, or every edge is a grey blur. ([Departure Mono](https://departuremono.com))

## Space and shape

- Every page is a column 1200px wide in the middle of the window (`--column`), with a gutter of 20 to 64px once the window
  is narrower than that. Only colour and pictures run past it. The logo, the title, the words on every band and the footer
  all start on its left edge, and animals stand inside it (`column` in `components/dig/pictures.ts`). Layers of a course
  start one lane in, beside the rope.
- A band of colour is as tall as what's in it plus 74 to 110px. Bands meet at a wavy edge (`Edge` in `Rock.tsx`).
- Corners are 8 to 12px. Paper has an ink line, never a shadow.

## Buttons, fields and links

- **One big button on a screen** (`.go`): solid, in the words' own colour, with the ground's colour for its text, so it
  works on every layer. Anything else you can press is an outline or an underlined word.
- **A field you type in is plain paper.** No label floating inside, no glowing ring: the caret is enough when it's typed in. Keyboard
  focus still shows an outline on everything.
- **Links in text are underlined** in the text's own colour. A menu item has a red line under it when you're there.
- Everything you can tap is at least 44px tall.

## The pages

- **Home** (`app/(site)/page.tsx`): what this is in one line, over every course's animal walking. Then the courses you can
  start (a band each), the ones coming (a line each), the goals, how a lesson goes with a real guess to make, and the
  first AI lesson, which takes your name with you.
- **Every course** (`/learn`): the same bands and lines, by subject. `components/library/Course.tsx` draws both pages'.
- **The course** (`app/(site)/learn/[course]/page.tsx`, `components/dig/Layers.tsx`): a scene with its animal, what you can
  do by the end, what you need first, the layers, then where to go next. A layer's lessons are in a plain `<details>`; the first is open. Pointing at a bone names its
  lesson and the other way round.
- **A lesson you play** (`components/dig/Stage.tsx`): the scene fills the screen and the menu gives way to "Lesson 1 of 3".
  The notes under it are short, on sand, with the AI's slips beside them. A name typed before the game has loaded is
  kept, and hatches when it arrives.
- **Words** (`/glossary`), **About**, **Logo** (`/brand`) and the page that doesn't exist each have their own scene.
- **Phones** find search and the light switch in the footer, so the bar only holds the name and three words. On a lesson
  you read, they're also under the list of lessons (`PhoneTools`).
- **Words come first in a picture.** `paintLand` is told where they end: at night the moon moves out from behind them, no
  star lands between two words, and the volcano, the palm on the left and the winch stay clear of them. When a window is
  too short for two rows of animals, lesson three shows one row at full size.

Copy for all of these is in `content/game.json`, `content/dig.json` and `content/site.json`.

## The lesson kit

Every visual a lesson can use, in `components/mdx/kit/` and `components/mdx/Code.tsx`. The list with snippets, and
what each is for, is `BLOCKS` in `lib/lesson-rules.ts`: the Studio's editor and Claude (through the MCP server) read
the same list, so a new block shows up in both.

- **One look:** a tool, chart or question is paper: an ink line and square corners (the `inked` utility). A button or a box
  you type in has round corners, so you can tell what's for pressing. An aside isn't paper: it has a bar down its side
  (red for the true story, ink for advice). A formula stands on the page by itself. The course's colour is for charts and
  tools, red only for a mistake. The key idea is a yellow block, once or twice a lesson.
- **What moves** (`Flow`, `Runs`, `Pieces`, `Guess`) is CSS or a few lines of our own, starts when it's scrolled to, can be
  played again, and shows its finished state with `prefers-reduced-motion`.
- **The tools** (`components/mdx/kit/tools/`, `Grid.tsx`, `Still.tsx`) are the pictures of an idea: a grid of numbers, a slope,
  an arrow, a network, a convolution, attention, what runs when. Each is `Tool` paper from `parts.tsx`: its name, the picture,
  one line saying what the reader is looking at in numbers, sliders under a rule, and what to notice. A lesson gives them plain
  data, and formulas as text (`"x^2 - 3x"`), because the site's security rules don't let a page run code. What they work out is
  in `lib/mdx/maths.ts`, tested in `tests/unit/maths.test.ts`.
- **Colour in a tool:** the course's colour is more of something, orange is below zero, yellow is what you're looking at, and red
  is a mistake. Cells, tiles and boards are paper in both modes.
- **Every block has a plain-text version** (`SAY` in `lib/markdown.ts`), because each lesson is also served as Markdown at
  its own address plus `.md`. A test fails if a new block doesn't.
- **A common belief** (`Mistake`) is a slip of paper with "Nope" stamped on it, the same slip the AI's words are on.
- **Code** is a dark box in both modes. Fences take `file=` and `mark=`; ` ```output ` joins the box above; ` ```diff `
  and ` ```console ` have their own styles; `<CodeTabs>` shows one version at a time. Highlighting happens at build time.
- **Charts** (`LineChart`, `Bars`, `DataTable`) are drawn at build time. Lines are SVG stretched to the box, labels are
  HTML, so text stays at reading size on a phone. Each carries its numbers as a hidden table for screen readers.
  Placeholder numbers must be marked `example`.
- **Maths** (`Formula`, `M`) is TeX turned into MathML at build time by Temml. Only `\class{k1|k2|k3}` is trusted.
- **Checkpoints** are one-tap questions, headed "Your turn". They and `Quiz` are counted.
- **Glossary words** (`<Term id>`) must exist in `lib/glossary.ts`, or the build stops.
- The maths behind them (scales, softmax, error-bar verdicts) is `lib/mdx/kit.ts`, tested in `tests/unit/kit.test.ts`.

## The chapter reader

A lesson you read opens on a band of its layer's rock, with where it is in the course, the title, a line that says what it is, and the skeleton with this lesson's
bone lit. Under it is the reader (`components/reader/`, styled by `styles/reader.css`).

- **One bar at a time:** the site's bar at the top of the page; once the band has scrolled away, the lesson's own bar,
  with the mark, the title, section arrows and settings.
- **Settings:** reading mode, sound, and larger text. Escape closes them. Choices are kept in the browser.
- **The course rail** has a line for each layer with something to read, and under the one you're in its lessons, a bone each:
  yellow, or cream once you've read it. The other layers lead to their place on the course page, so 200 lessons fit as well as 20. Under 1024px it's a drawer; under 640px a dock at the bottom steps between sections.
- **Definitions:** `<Term id>` (from the glossary) and `<Def d="…">` (this lesson only) open in the margin.
- **Figures:** `<Figure caption="…">` opens full size over the page.
- Reaching the end marks the lesson read, and its bone turns cream on the course page.

## Being found

- **Search engines:** every page has its own title, description, address and sharing picture. The structured data
  (`lib/seo.ts`) says what each page is: a course with its outcomes, a lesson with its question, answer and dates, a
  glossary term. It only says what the page shows.
- **AI assistants:** `/llms.txt` is a map of the library, `/llms-full.txt` is all of it, and every lesson is Markdown at
  `<its address>.md`, linked from the page. `app/robots.ts` lets them in.
- **Soon after a change:** a deploy tells the engines that use IndexNow which pages changed (`scripts/indexnow.mjs`).

## Links and downloads

- **Links:** import `Link` from `components/SmartLink.tsx`, not `next/link`. It loads a page on hover, focus or touch, not
  when the link scrolls into view. The menu bar is the one exception, so its pages open at once.
- **Italics** cost a 100KB font. The home page uses none; a browser test checks it.
- **The game** loads after the page's words, and only on the pages that play it.
- **The home page's sharing picture** is a photograph of the real first screen: `node scripts/og-home.mjs`.
- **Raised digits** (e⁷⁰⁹, pⁿ) are typed as they are and set as superscripts by `lib/mdx/raised.mjs`, because Newsreader
  only draws ¹ ² ³.
