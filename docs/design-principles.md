# Design principles

General rules for any design, page or product we make. They came from reviewing this site screen by screen, but none
of them is specific to it: hand this file to any designer or AI as the brief for what "good" means here.

## 1. Taste

- **Clean first.** As few things on the page as it can live with. When in doubt, take it out: a label, a box, a badge, a list
  of promises, a second button.
- **Say what it is, straight away.** A visitor knows in five seconds what we teach and where to start. Clear beats clever.
- **Every picture is about the subject.** A slope, a network, a request going to a server. No mascots, no theme laid over the
  content, nothing that's only there to be charming. If it doesn't teach, it goes.
- **No gimmicks.** Stamps, slips of paper, joke answers, speech bubbles and “you go first” boxes all got between people and
  what they came for.
- **No AI slop:** no gradient washes, emoji, pastel cards, giant rounded squares, generic hero art, or headings that promise
  instead of say.
- **Learn from a reference, don't copy it.** Study how a great site solves a problem, then solve it in our own visual language.
- **Craft lives in the details:** alignment, spacing and how a hover feels are what make people admire a site.

## 2. Show, don't tell

- **Drawings look sketched by hand,** the way somebody good would at a whiteboard: ink lines gone over twice, hatching for a
  fill, handwriting for the words. Straight on the page, with no box round them.
- Every chart, table, diagram and tool uses the same pen, so a lesson looks like one person drew all of it.
- Show the real thing working: the first screen has a real model's own next words on it, not a picture of the idea of AI.
- **A drawing every hundred words or so,** and the first one holds the whole idea. One thing, drawn once, comes back with one part of
  it in colour each time.
- **Everything is said in the drawing:** names beside things with a thin line, no title over it, no caption under it. A colour means
  one thing.
- **A phone gets its own version of a drawing,** laid out again, so its words are never small.
- Something to move beats something to read. What it does is obvious without instructions.
- Nothing empty on arrival. The first screen already shows something happening, for people who only scroll.

## 3. Typography

- One fixed type scale, a small set of sizes, enforced everywhere (a test fails on anything else).
- Two weights: one to read, one for headings and buttons.
- Body text that's comfortable at arm's length (19px in our face), lines capped at about 65-75 characters. Nothing under
  14px: small grey type makes a page feel like software.
- **A lesson is read in one face.** In the reading column everything is Newsreader, title and headings too. A heading is told from the
  text by its size and the room over it, and you can tell at a glance: the title is 2.5 times the text and light, a section head
  1.5 times and bold, with four empty lines over it and one under.
- Everywhere else, two faces with a job each: Departure Mono for titles, Newsreader for everything you read, subheadings included. A third,
  Excalifont, is the handwriting inside drawings and never leaves them. Capitals only for the names in Departure round a lesson.
- A title is the biggest thing on the page, never the whole page: it takes a third of the first screen at most. Work its
  size out from the column it sits in, not from the window.
- The logo's wordmark uses the site's own type family.
- Titles are never cut off: they step down a size on narrow screens and wrap into balanced lines, no lone last word.

## 4. Layout, alignment and spacing

- Everything sits on one grid: menu bar, content and footer share the same edges. Nothing pokes out.
- **One text size, and everything else is a multiple of it** (docs/design-system.md). A lesson's title and its line are centred over a wide
  picture with a hair line round it, and the text is a narrower column under that. Small text with a lot of air looks calmer than big text.
- **It looks right at 100%:** nobody should have to zoom out to 80%. Smaller words, more air, and the room at the sides put to use. A lesson is a sheet exactly in the
  middle of the window, with the course at the left edge and the sections at the right one. Reading mode takes both away and moves nothing.
- On a wide screen the page is a column in the middle. Words pinned to the far left of a wide window look lost.
- One spacing scale; consistent margins between sections.
- No dead gaps, especially on phones.
- Layouts change shape, not just size: two small cards per row on a phone, not one giant card.
- Design for every width from 320px to very wide screens, in light and dark mode.

## 5. Colour

- A white page, black ink, one red. That's nearly all of it.
- Red marks a mistake, or where you are. Nothing else is red, except a line in a drawing that needs a second colour to be read.
- Drawings have a few coloured pens (blue first). Yellow is a marker: it picks out the one thing to look at.
- Colour carries meaning. It signals; it doesn't decorate.
- Every text colour passes contrast checks, small grey text included, by day and by night.

## 6. Structure and navigation

- A contents list beats a grid of cards for anything with an order: name, dotted line, minutes.
- Order is the structure. Don't group by level or type when a sequence already exists.
- **The list beside a lesson is names and nothing else:** every part in capitals with its lessons under it, and the one you're on in red. No
  course title, ticks, progress, counts, minutes, dotted lines or links to the rest of the site.
- **Quiet until you ask:** the ruler is only ticks and a number. Its names come when you point at it, one after another from the top, and
  leave from the bottom.
- Every item has the same weight. Some bold and some not reads as a mistake.
- It scales by getting longer, never by changing shape: 10 items or 1,000.
- One view. A switch between two layouts means we couldn't decide.
- Say what isn't finished, plainly, where people will meet it. Never let a plan look like a product.
- The menu bar is minimal: the name and three words.
- End with one thing to do next.

## 7. Interaction and motion

- Pointing at a thing shows what it is, in place, without anything jumping.
- **A card in a list waits, then keeps up.** Rest on a lesson for 950ms and its picture comes up. Move straight on to another and it
  swaps at once. Leave, and it waits again. So it never gets in the way of somebody who's only passing.
- Never lose what somebody typed or pressed because the page was still loading.
- Motion is fast and smooth: when switching, fade the old out and pop the new in, with no lag.
- Hover effects are for the mouse; touch and keyboard get a clean version that works without them.
- Respect reduced-motion settings.
- Nothing moves by itself for longer than five seconds.
- **Sound only answers a tap.** Never on scroll, never on hover, never by itself. Quiet, soft notes, and one switch turns them off.
- A text field looks like one before it's touched, and stays calm when it is: the edge darkens, the caret appears, no
  glowing box around it.

## 8. Components

- No boxes. Space and size say what belongs together. A line goes where something ends.
- One component language everywhere: menu, footer, reading page and admin share the same patterns.
- Social and brand sections are designed, never left as default buttons.

## 9. Content

- **Start on the topic.** The first sentence of a lesson is about the thing. No date, no story, no question, no list of what
  you'll be able to do, no reading time.
- **Teach each subject its own way.** Maths wants something to move by hand; code wants to be broken and fixed; operations want
  a request to follow. The bones stay the same so people know where they are; what does the teaching changes.
- **A title is the topic, and nothing else.** “Derivatives”, not “How a derivative tells you…”. One plain line under it says what
  it is. What people search for goes where only search engines see it.
- **One example from ordinary life, all the way through.** A taxi, a café, a walk. Never AI to explain AI. By hand with small
  numbers first, then the formula, then code that prints the same numbers.
- **A lesson is one story.** Start with the simplest thing that could work, let it break, fix it. Few headings, no bullet points, then
  problems with worked answers, and its own words explained at the end (`docs/writing-lessons.md`).
- **We're the source.** No reference lists and no quoting. What's on the page is measured by us, worked out on the page, or
  plain fact. A name stays where a licence asks for one. The one exception is a daily paper (`/papers/daily`): it explains
  somebody else's work, so it names them and ends with every source, each a link and a line saying what's there.
- Titles have no riddles and no jokes.
- Plain words, the way a good teacher talks. No filler, no mottos, no em dashes.
- Written for everyone, everywhere: no example that only makes sense in one country.
- Never present made-up numbers or placeholder text as real.

## 10. Engineering

- Nothing hardcoded: text, links, counts, drawings and the glossary are content, so an admin or an AI can write a whole lesson
  without touching code. New code is only for something nobody could do before.
- Utility-first CSS (Tailwind) with design tokens defined once, so off-brand values can't creep in.
- Automated tests guard quality: alignment, overflow, accessibility, and the design rules themselves.
- Production-ready by default: security headers, SEO, fast loads, Lighthouse.
- Plan for scale from day one, including an admin and an AI (MCP) interface with safety rules. A new subject, course or
  lesson is new content, never new code.

## 11. Working together

- Big visual changes start as a prototype (a design canvas); build once it's approved.
- Get one page right before touching a hundred.
- Approved work ships live without asking again.
- Restate a complex request before building it.
- Study a reference deeply, absorb the idea, make it our own.
- Verify everything: screenshots at every width, both modes, and the live site after each deploy.
