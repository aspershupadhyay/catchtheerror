# CURRICULUM.md

How every course here is shaped, and the order they're meant to be taken in. The routes themselves (every layer,
lesson and planned lesson, with the question each one answers) are data in `content/courses/<slug>.json`, so the site,
the course pages and this file can't drift apart.

## The shape of the library

- **A field is a subject:** AI, the web, programming, data, systems, security. Every course sits in one. A new field is
  a new entry in `content/library.json` (or the Studio's "Fields and goals"), and the site grows a section for it.
- **A goal is a reason to be here:** work in AI, move into software, just understand it. It lists the courses that get
  you there, in order. We say what you'll be able to do, never that you'll get a job.
- **A course is a plan first.** All of its lessons are on show from the day it's planned, and every unwritten one says
  so. With no lessons written it's under "Coming next", its page tells search engines to stay away, and it isn't in the
  sitemap. The first written lesson changes all of that by itself.

## The shape of a course

- **It says where it gets you.** Three to six outcomes, each finishing the sentence "You can…", and what you need before
  lesson one. Only what the lessons teach.
- **Parts are topics, named the way you'd look them up:** "Transformers", "Joining tables". A part can also carry a
  `fault`, what you can't do until you've done it, and what goes wrong without it on a slip of paper (`says`). In the AI
  course that's one small AI answering the same question worse or better all the way down.
- **Nothing arrives before it's needed.** The maths turns up in the parts where the AI can't go on without it, never as
  a course of its own at the start.
- **Each part assumes only the ones above it.** Up to 16 parts of up to 16 lessons (`PLAN_LIMITS` in
  `lib/content-schema.ts`). A side tunnel (`"side": true`) is worth digging but nothing below depends on it.
- **On the page it's a hole in the ground.** Each part is a layer of rock that hides a skeleton (`dino`, drawn from its
  spelling), with one bone for each lesson. Do them all and it stands up.
- **Titles that make sense on their own.** A lesson's title names its topic and says what you'll get: "How softmax turns
  scores into probabilities". 60 characters at most (`TITLE_MAX`), no bare jargon and no puns. The topic alone ("Softmax") is
  its `short` title, for menus.

## The kinds of lesson

A lesson is one of four kinds. Each is a fixed order of parts, so a new lesson is only new words. The kinds are data
(`TEMPLATES` in `lib/lesson-rules.ts`), and the Studio, Claude and the tests all read the same list.

| Kind | For | In this order |
| ---- | --- | ------------- |
| `idea` | How something works | A true story · your guess · watch it or try it · the one idea to keep · where you'd use it · a check question · sources |
| `build` | Something the reader makes | A true story · your guess · code that runs, and what it prints · the one idea · where you'd use it · a check question · sources |
| `case` | A real failure, taken apart | A true story · your guess · watch it · the one idea · what to do about it · a check question · sources |
| `play` | A game built in code | The game, then short notes and sources |

A fifth kind is one more entry in `TEMPLATES`. Nothing else needs to change.

## The rules for one lesson

1. **Open with something that really happened,** with its date and a link to who says so. Never invent one.
2. **The reader guesses before you explain.** The explanation comes after, and it's short.
3. **One question.** A lesson is planned when its question is written. If the question doesn't make you curious, the
   lesson isn't ready to be written. Ten minutes at most; if it runs longer, it's two lessons.
4. **Answer it straight, too.** `answer` is the question answered in a sentence or two. It's one tap from the top of the
   lesson, and it's what search engines and AI assistants quote.
5. **Say what they'll be able to do** (`learn`), two to four things, and teach every one of them.
6. **No word gets past you.** Explain it there and then, or link it to the glossary.
7. **A source for every number,** at the end of the lesson. Numbers we can count ourselves are counted by the page.
8. **Name the wrong idea.** The reasonable belief that happens to be false, and why it's easy to hold.
9. **Say where it's used.** Somebody's real job, and the thing they'd do. If people who are good at this disagree, say so.
10. **Fix mistakes in public.** Correct the lesson, change its `updated` date, and say what changed.

`houseRules` in `lib/lesson-rules.ts` checks the ones a program can check, including example text nobody replaced. The
Studio and Claude see the same list.

How to write one, the voice, and what the small AI scores at each point of the AI course are in
[docs/writing-lessons.md](docs/writing-lessons.md).

## The order

```
How the web works ──┬──> Security for builders
   (start here)     └──> System design, plainly

Python from zero ───┬──> AI from the ground up, once you write code in it
                    └──> SQL and databases

Git without fear
   (any time)
```

- **How the web works** comes first for most people: nearly everything else (security, system design, and much of
  building with AI) happens over the web.
- **AI from the ground up** starts with no code at all. Knowing some Python helps from the second part on.
- **Git without fear** stands alone.
- **Security** and **System design** build on the web course; their lessons link back to it where it matters.

## Courses

Every course, part and planned lesson is in `content/courses/`, and [/learn](https://catchtheerror.com/learn) shows all of
them with how many are ready, so this file doesn't repeat the counts.

The AI course covers what paid AI research courses cover, in our own order and our own words, and it's free. Its first
part is played: three fixes to a letter model that names dinosaurs.

## Writing order

1. The rest of the web course's first part (How DNS works, The padlock), then the other six it still needs.
2. The first part of Python from zero, because two of the three goals start there.
3. Then the course most people ask for. The AI course is written from top to bottom.

## Adding a lesson

Use the Studio or Claude (docs/admin.md), or by hand:

1. Write `content/lessons/<slug>.mdx` with its `meta` (title, description, question, answer, learn, template, myth, minutes,
   level, published). `seo` is a different title for search results, and lessons hardly ever need one.
2. In the course's file, replace the planned slot (`{ "planned", "question" }`) with the slug. The bone turns yellow.
3. Link any new terms from `lib/glossary.ts`.

A lesson you play also has `play` in its `meta`, which names a scene in `components/dig/game.ts`. Its words are in
`content/game.json`, and the MDX is the notes under it.
