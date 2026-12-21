# Design principles

General rules for any design, page or product we make. They came from reviewing this site screen by screen, but none
of them is specific to it: hand this file to any designer or AI as the brief for what "good" means here.

## 1. Taste

- **Quiet beats loud.** Oversized type, big cards and heavy weights read as cheap. Calm pages have more presence.
- **No AI slop:** no sticky notes, gradient washes, emoji decoration, generic hero art, or decoration that explains
  nothing.
- **Every element earns its place.** If readers already know it ("who this is for", "what you'll learn"), cut it.
- **Learn from a reference, don't copy it.** Study how a great site solves a problem, then solve it in our own
  visual language.
- **Craft lives in the details:** alignment, spacing and how a hover feels are what make people admire a site.

## 2. Show, don't tell

- The first screen explains itself visually: a visitor understands it without reading a paragraph.
- Visuals belong to the subject: a diagram of the actual idea, never stock decoration.
- Visuals blend into the page: transparent backgrounds, the same palette, never pasted-on boxes.
- Show the real thing: a preview of the actual content beats a description of it.
- Let people do something first, then show them what really happened. A result they watch beats a sentence about it.

## 3. Typography

- One fixed type scale, a small set of sizes, enforced everywhere (a test fails on anything else).
- Restrained weights: regular and medium; bold almost never.
- Body text around 16-17px, comfortable line height, lines capped at about 65-75 characters.
- Headings smaller than instinct says: hierarchy comes from contrast and space, not size alone.
- A technical brand uses a modern technical face: a clean sans for text, a monospace for labels and metadata.
- The logo's wordmark uses the site's own type family.
- Titles are never cut off: they step down a size on narrow screens and wrap into balanced lines, no lone last word.

## 4. Layout, alignment and spacing

- Everything sits on one grid: menu bar, content and footer share the same edges. Nothing pokes out.
- One spacing scale; consistent margins between sections.
- No dead gaps, especially on phones.
- Layouts change shape, not just size: two small cards per row on a phone, not one giant card.
- Design for every width from 320px to very wide screens, in light and dark mode.

## 5. Colour

- Colour is a system, not a set of picks: each category owns one hue, and every shade comes from one formula.
- Use a perceptual colour space (OKLCH) so different hues carry equal weight.
- Colour carries meaning (calm, caution, safety, depth). It signals; it doesn't decorate.
- Highlights take the category's own colour, not one global accent everywhere.
- Every text colour passes contrast checks, small grey labels included.

## 6. Structure and navigation

- A table of contents beats a grid of cards for anything with an order: title, dotted leader, metadata on the right.
- Order is the structure. Don't group by level or type when a sequence already exists.
- Every item has the same weight. Some bold and some not reads as a mistake.
- Remove clutter such as item numbers when the order already speaks.
- It scales by getting longer, never by changing shape: 10 items or 1,000.
- Give simple view switches (List · Map) rather than filters people have to think about.
- The menu bar is minimal, aligned, and shows useful live information such as counts.

## 7. Interaction and motion

- Hover focuses attention: fade everything else, keep the target sharp, show a preview beside it.
- Motion is fast and smooth: when switching, fade the old out and pop the new in, with no lag.
- Hover effects are for the mouse; touch and keyboard get a clean version that works without them.
- Respect reduced-motion settings.
- A text field looks like one before it's touched, and stays calm when it is: the edge darkens, the caret appears, no
  glowing box around it.

## 8. Components

- Cards are small and quiet: subtle borders, light shadows, nothing oversized.
- One component language everywhere: menu, footer, reading page and admin share the same patterns.
- Social and brand sections are designed, never left as default buttons.

## 9. Content

- Plain language, no filler; a source for every fact.
- Write the way a person talks, with real details. No mottos, no short clever lines in a row: they read as AI slop.
- Written for everyone, everywhere: no example that only makes sense in one country.
- Never present made-up numbers or placeholder text as real.
- If nobody asked for it and it adds noise, remove it.

## 10. Engineering

- Nothing hardcoded: text, links and counts come from data, so an admin can change them.
- Utility-first CSS (Tailwind) with design tokens defined once, so off-brand values can't creep in.
- Automated tests guard quality: alignment, overflow, accessibility, and the design rules themselves.
- Production-ready by default: security headers, SEO, fast loads, Lighthouse.
- Plan for scale from day one, including an admin and an AI (MCP) interface with safety rules.

## 11. Working together

- Big visual changes start as a prototype (a design canvas); build once it's approved.
- Approved work ships live without asking again.
- Restate a complex request before building it.
- Study a reference deeply, absorb the idea, make it our own.
- Verify everything: screenshots at every width, both modes, and the live site after each deploy.
