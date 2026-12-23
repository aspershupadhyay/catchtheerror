# CURRICULUM.md

How every course here is shaped, and the order they're meant to be taken in. The routes themselves (every part,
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

- **It opens with what people came for.** The AI course starts with how a chatbot writes, not with the maths behind it. The
  maths turns up in the parts that need it.
- **Parts are topics, named the way you'd look them up:** “Attention and transformers”, “Joining tables”. Each has one line and a
  drawing of the idea (`sketch`, one of `SKETCHES` in `lib/content-schema.ts`).
- **Each part assumes only the ones above it.** Up to 16 parts of up to 16 lessons (`PLAN_LIMITS` in `lib/content-schema.ts`). An
  optional part (`"side": true`) is worth doing but nothing below depends on it.
- **On the page it's a contents list:** every lesson by name, with its minutes, numbered straight through the course.
- **What you'll be able to do** (`outcomes`) and what you need first (`start`) are for search engines and AI assistants. The page
  says what it is in one line and lists what's in it. Only claim what the lessons teach.
- **A lesson's title is its topic,** the way you'd look it up: “Softmax”. 34 characters at most (`TITLE_MAX`). The `line` under it
  says what it is, and `seo` is the longer title that search results show.

## The kinds of lesson

The kind says what a lesson can't do without (`TEMPLATES` in `lib/lesson-rules.ts`). How it's taught depends on the subject:
[docs/writing-lessons.md](docs/writing-lessons.md) has a way for each part of the course.

| Kind | For | It must have |
| ---- | --- | ------------ |
| `idea` | How something works | Something to look at or move |
| `build` | Something the reader makes | Code that runs, and what it prints |
| `case` | What goes wrong at work, and how to stop it | Something to look at or move |

A new kind is one more entry in `TEMPLATES`. Nothing else needs to change.

## The rules for one lesson

1. **Start on the topic.** The first paragraph says what the thing is. Only its picture comes before it.
2. **One example from ordinary life, all the way through.** By hand with small numbers, then the formula, then code.
3. **One question.** A lesson is planned when its question is written. Ten minutes at most; if it runs longer, it's two lessons.
4. **No boxes round the text.** No opening story, guess box, key idea, stamped myth, quiz or source list (`RETIRED`).
5. **No word gets past you.** Explain it there and then, and list it in `words`, the lesson's own glossary at its end.
6. **We're the source.** Numbers are measured by us or worked out on the page. Where a licence asks for a name, it gets one.
7. **Tell people about the mistake they're about to make,** at the moment they'd make it.
8. **Say where it's used,** once the idea stands. If people who are good at this disagree, say so.
9. **End with three lines to keep and three problems to try,** each with its answer worked out.
10. **Fix mistakes in public.** Correct the lesson and change its `updated` date.

`houseRules` in `lib/lesson-rules.ts` checks the ones a program can check. The Studio and Claude see the same list.

## The order

```
How the web works ──┬──> Security for builders
   (start here)     └──> System design, plainly

Python from zero ───┬──> Build AI from scratch, once you write code in it
                    └──> SQL and databases

Git without fear
   (any time)
```

- **How the web works** comes first for most people: nearly everything else (security, system design, and much of
  building with AI) happens over the web.
- **Build AI from scratch** starts with no code at all. Knowing some Python helps from the second part on.
- **Git without fear** stands alone.
- **Security** and **System design** build on the web course; their lessons link back to it where it matters.

## Courses

Every course, part and planned lesson is in `content/courses/`, and [/learn](https://catchtheerror.com/learn) shows all of
them with how many are ready, so this file doesn't repeat the counts.

The AI course covers what paid AI research courses cover, in our own order and our own words, and it's free.

## Writing order

1. The rest of the web course's first part (How DNS works, The padlock), then the other six it still needs.
2. The first part of Python from zero, because two of the three goals start there.
3. Then the course most people ask for. The AI course is written from top to bottom.

## Adding a lesson

Use the Studio or Claude (docs/admin.md), or by hand:

1. Write `content/lessons/<slug>.mdx` with its `meta` (title, line, picture, words, seo, description, question, answer, learn,
   template, minutes, level, published), and draw its picture in `lib/pictures/`. Without one it borrows its part's drawing, and
   the tests say so.
2. In the course's file, replace the planned slot (`{ "planned", "question" }`) with the slug.
3. Link any new terms from `lib/glossary.ts`.
