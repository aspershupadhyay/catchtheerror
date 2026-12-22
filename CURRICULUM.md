# CURRICULUM.md

How every course here is shaped, and the order they're meant to be taken in. The routes themselves (every layer,
lesson and planned lesson, with the question each one answers) are data in `content/courses/<slug>.json`, so the site,
the course pages and this file can't drift apart.

## The shape of a course

- **A course is a hole in the ground.** You start on the grass and dig. Every part is a layer, and in the AI course
  every layer is one thing wrong with the same small AI. It says something wrong at the top of the layer, and the
  layer's lessons fix it. By the bottom it talks, and you built it.
- **Nothing arrives before it's needed.** The maths turns up in the layers where the AI can't go on without it, never
  as a course of its own at the start.
- **Each layer assumes only the ones above it.** Up to 16 layers of up to 16 lessons (`PLAN_LIMITS` in
  `lib/content-schema.ts`). A side tunnel (`"side": true`) is worth digging but nothing below depends on it.
- **A lesson is a bone.** Each layer hides a skeleton (`dino`, drawn from its spelling) with one bone for each lesson.
  Do them all and it stands up.
- **Short, plain titles.** A lesson's title is its topic, the way you'd say it: "Tokens", "Gradients", "How DNS
  works". 32 characters at most (`TITLE_MAX`). The question carries the hook, not the title.
- **The whole plan is on show, and it says what isn't there.** Unwritten lessons are faint bones and are marked "not
  made yet"; they're never links. A course goes public once it has a written lesson.

## The rules for one lesson

1. **You go first.** A new lesson starts with something to do, usually a guess that turns out wrong. The explanation
   comes after, and it's short: what you just did, what the big ones do, what it's called.
2. **One question.** A lesson is planned when its question is written. If the question doesn't make you curious, the
   lesson isn't ready to be written. Ten minutes at most; if it runs longer, it's two lessons.
3. **No word gets past you.** Explain it there and then, or link it to the glossary.
4. **A source for every number,** at the end of the lesson. Numbers we can count ourselves are counted by the page.
5. **Start from the wrong idea.** Name the reasonable belief that happens to be false, and show why it's easy to hold.
6. **Say what we don't know.** If people who are good at this disagree, say so.
7. **Fix mistakes in public.** Correct the lesson, change its `updated` date, and say what changed.

`houseRules` in `lib/lesson-rules.ts` checks the ones a program can check. The Studio and Claude see the same list.

## The order

```
How the web works ──┬──> Security for builders
   (start here)     └──> System design, plainly

AI from the ground up        Git without fear
   (any time)                   (any time)
```

- **How the web works** comes first for most people: nearly everything else (security, system design, and much of
  building with AI) happens over the web.
- **AI from the ground up** and **Git without fear** stand alone. They can be taken in any order.
- **Security** and **System design** build on the web course; their lessons link back to it where it matters.

## Courses

| # | Course | Parts | Lessons planned | Public |
| - | ------ | ----- | --------------- | ------ |
| 01 | How the web works | From address to page · Talking HTTP · Inside the browser | 9 | 2 written |
| 02 | AI from the ground up | It makes no sense · It can’t tell how wrong it is · It can’t fix itself · It’s only got one brain cell · It takes all night · It’s never seen anything (side) · Its cousin talks funny (side) · It only knows dinosaurs · It loses the thread · It hasn’t read enough · It won’t answer the question · It’ll do anything for a treat · It makes things up · It believes everything it reads · It breaks if you touch it · It only lives on your laptop | 128 | 8 written |
| 03 | Git without fear | What Git stores · Working with others · Undoing things | 8 | hidden |
| 04 | Security for builders | Secrets · Access · Attacks | 8 | hidden |
| 05 | System design, plainly | One machine · Many machines · When things break | 9 | hidden |

The AI course covers what paid AI research courses cover, in our own order and our own words, and it's free. Its first
layer is played: three fixes to a letter model that names dinosaurs. The five older lessons sit in the layers they
belong to until they're rebuilt the same way.

## Writing order

1. AI, layer two (It can't tell how wrong it is), then straight down. Each layer picks up the AI where the last left it.
2. The five older AI lessons, rebuilt so you go first, as the dig reaches them.
3. The web course's first layer (How DNS works, The padlock).

## Adding a lesson

Use the Studio or Claude (docs/admin.md), or by hand:

1. Write `content/lessons/<slug>.mdx` with its `meta` (title, description, question, myth, minutes, level, published).
2. In the course's file, replace the planned slot (`{ "planned", "question" }`) with the slug. The bone turns yellow.
3. Link any new terms from `lib/glossary.ts`.

A lesson you play also has `play` in its `meta`, which names a scene in `components/dig/game.ts`. Its words are in
`content/game.json`, and the MDX is the notes under it.
