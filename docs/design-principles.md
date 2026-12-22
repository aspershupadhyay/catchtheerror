# Design principles

General rules for any design, page or product we make. They came from reviewing this site screen by screen, but none
of them is specific to it: hand this file to any designer or AI as the brief for what "good" means here.

## 1. Taste

- **A site needs a world of its own.** Tidy, tasteful and cold (cream paper, a serif, small black dots) looks like
  everybody else and gives nobody a reason to care. Pick one idea and draw every page from it: a character, a place, a
  story that carries you down the page.
- **Loud pictures, quiet interface.** The scene can fill the screen. The buttons, fields and labels round it stay few
  and plain.
- **No AI slop:** no gradient washes, emoji decoration, pastel cards, giant rounded squares, generic hero art, or
  decoration that explains nothing.
- **It has to be about the person looking.** Their name, their guess, their mistake. People try it, then try a friend's.
- **Every element earns its place.** If readers already know it, cut it. What they can't know yet, like what they'll be
  able to do at the end, is worth a line.
- **Say what it is before being clever.** A visitor knows in five seconds that this is a place to learn, and what they
  can learn. Play is how it teaches, never what it seems to be selling.
- **Learn from a reference, don't copy it.** Study how a great site solves a problem, then solve it in our own
  visual language.
- **Craft lives in the details:** alignment, spacing and how a hover feels are what make people admire a site.

## 2. Show, don't tell

- The first screen explains itself visually: a visitor understands it without reading a paragraph.
- Visuals belong to the subject: a diagram of the actual idea, never stock decoration.
- Visuals blend into the page: transparent backgrounds, the same palette, never pasted-on boxes.
- Show the real thing: a preview of the actual content beats a description of it.
- Let people do something first, then show them what really happened. A result they watch beats a sentence about it.
- A mistake should be visible before it's explained: a wrong letter is a leg in the wrong place.
- Nothing empty on arrival. The first screen already shows something happening, for people who only scroll.

## 3. Typography

- One fixed type scale, a small set of sizes, enforced everywhere (a test fails on anything else).
- Two weights: one to read, one for headings and buttons.
- Body text that's comfortable at arm's length (19px in our face), lines capped at about 65-75 characters. Nothing under
  14px: small grey type makes a page feel like software.
- Two faces with a job each: Departure Mono for titles, Newsreader for everything you read, subheadings included. No small
  capitals.
- A title is the biggest thing on the page, never the whole page: it takes a third of the first screen at most. Work its
  size out from the column it sits in, not from the window.
- The logo's wordmark uses the site's own type family.
- Titles are never cut off: they step down a size on narrow screens and wrap into balanced lines, no lone last word.

## 4. Layout, alignment and spacing

- Everything sits on one grid: menu bar, content and footer share the same edges. Nothing pokes out.
- On a wide screen the page is a column in the middle. Words pinned to the far left of a wide window look lost.
- One spacing scale; consistent margins between sections.
- No dead gaps, especially on phones.
- Layouts change shape, not just size: two small cards per row on a phone, not one giant card.
- Design for every width from 320px to very wide screens, in light and dark mode.

## 5. Colour

- Colour is a system, not a set of picks: each category owns one hue, and every shade comes from one formula.
- Use a perceptual colour space (OKLCH) so different hues carry equal weight.
- Colour carries meaning (calm, caution, safety, depth). It signals; it doesn't decorate.
- One colour is kept for one meaning. Red is a mistake, so nothing else is red.
- Every text colour passes contrast checks, small grey labels included.

## 6. Structure and navigation

- A path beats a grid of cards for anything with an order. Let its shape say what it is: a course goes down in layers.
- Order is the structure. Don't group by level or type when a sequence already exists.
- Every item has the same weight. Some bold and some not reads as a mistake.
- Remove clutter such as item numbers when the order already speaks.
- It scales by getting longer, never by changing shape: 10 items or 1,000.
- One view. A switch between two layouts means we couldn't decide.
- Say what isn't finished, plainly, where people will meet it. Never let a plan look like a product.
- The menu bar is minimal: the name and three words.

## 7. Interaction and motion

- Pointing at a thing shows what it is, in place, without anything jumping.
- Never lose what somebody typed or pressed because the page was still loading.
- Motion is fast and smooth: when switching, fade the old out and pop the new in, with no lag.
- Hover effects are for the mouse; touch and keyboard get a clean version that works without them.
- Respect reduced-motion settings.
- A text field looks like one before it's touched, and stays calm when it is: the edge darkens, the caret appears, no
  glowing box around it.

## 8. Components

- Use a card only for a thing you'd pick up. Where there is one, it's paper with an ink line, no shadow.
- One component language everywhere: menu, footer, reading page and admin share the same patterns.
- Social and brand sections are designed, never left as default buttons.

## 9. Content

- Plain language, no filler; a source for every fact.
- Write the way a person talks, with real details. No mottos, no short clever lines in a row: they read as AI slop.
- Written for everyone, everywhere: no example that only makes sense in one country.
- Teach from things that really happened, with the date and the source, and say where somebody would use it at work.
- Never present made-up numbers or placeholder text as real.
- If nobody asked for it and it adds noise, remove it.

## 10. Engineering

- Nothing hardcoded: text, links and counts come from data, so an admin can change them.
- Utility-first CSS (Tailwind) with design tokens defined once, so off-brand values can't creep in.
- Automated tests guard quality: alignment, overflow, accessibility, and the design rules themselves.
- Production-ready by default: security headers, SEO, fast loads, Lighthouse.
- Plan for scale from day one, including an admin and an AI (MCP) interface with safety rules. A new subject, course or
  lesson is new content, never new code.

## 11. Working together

- Big visual changes start as a prototype (a design canvas); build once it's approved.
- Approved work ships live without asking again.
- Restate a complex request before building it.
- Study a reference deeply, absorb the idea, make it our own.
- Verify everything: screenshots at every width, both modes, and the live site after each deploy.
