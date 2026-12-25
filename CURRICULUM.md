# CURRICULUM.md

How every course here is shaped, and the order they're meant to be taken in. The routes themselves (every part,
lesson and planned lesson, with the question each one answers) are data in `content/courses/<slug>.json`, so the site,
the course pages and this file can't drift apart.

## The shape of the library

- **A field is a subject:** AI, the web, programming, data, systems, security. Every course sits in one. A new field is
  a new entry in `content/library.json` (or the Studio's "Fields and goals"), and the site grows a section for it.
- **A goal is a reason to be here:** build apps with AI, train models, move into software, just understand it. It lists the courses that get
  you there, in order. We say what you'll be able to do, never that you'll get a job.
- **A course is a plan first.** All of its lessons are on show from the day it's planned, and every unwritten one says
  so. With no lessons written it's under "Coming next", its page tells search engines to stay away, and it isn't in the
  sitemap. The first written lesson changes all of that by itself.

## The shape of a course

- **It opens with what people came for.** How AI works starts with how a chatbot writes, not with the maths behind it.
- **Parts are topics, named the way you'd look them up:** “Attention and transformers”, “Joining tables”. Each has one line and a
  drawing of the idea (`sketch`, one of `SKETCHES` in `lib/content-schema.ts`).
- **Each part assumes only the ones above it.** Up to 16 parts of up to 16 lessons (`PLAN_LIMITS` in `lib/content-schema.ts`). An
  optional part (`"side": true`) is worth doing but nothing below depends on it. A lesson has one home. If it belongs in another course too, name it
  in that part's `also`: the course page lists it there and links to where it lives.
- **On the page it's a contents list:** every lesson by name, with its minutes, numbered by its part (`03.02`), and each part says how much is in it.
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
9. **One idea, then use it.** Something to do comes before halfway, and every lesson ends in its own way. The lessons written before
   26 December 2026 nearly all end on the same two sections; new ones don't.
10. **Fix mistakes in public.** Correct the lesson and change its `updated` date.

`houseRules` in `lib/lesson-rules.ts` checks the ones a program can check. The Studio and Claude see the same list.

## The order

A course says what to take before it (`needs` in its file). From those the site works out the whole path back to the beginning
(`before` in `lib/content-schema.ts`), puts it in the structured data and in llms.txt, and checks that it never goes round in a
circle. The home page shows the courses of the first subject in `content/library.json` in the order they're listed there.

```
How AI works ──> Maths for AI ──> Machine learning
  (no maths,        (from what     Deep learning ──> Natural language processing ──> Large language models
   start here)      a letter is)               ├──> Computer vision
                                               └──> Reinforcement learning
Python from zero ──> all of the above that has code, AI engineering and MLOps

Git without fear, SQL and databases, Security for builders, System design: any time
```

- **How AI works** is the front door: what people came for, with nothing needed first. Every lesson after it has a harder one to
  lean on.
- **Each subject goes from its first idea to its hardest one.** Its first part assumes only what its `start` says, in words, and
  names the courses it leans on by their titles, so the page can link them.
- **A lesson lives in one course,** the one where somebody would look for it. Others link to it. Moving one needs its old address,
  and the `.md` one, in `public/_redirects`. A test checks that each leads to a page in one step.

## Courses

Every course, part and planned lesson is in `content/courses/`, and [/learn](https://catchtheerror.com/learn) shows all of
them with how many are ready, so this file doesn't repeat the counts.

The AI courses cover what paid AI research courses cover, in our own order and our own words, and they're free. What each is
missing was found by comparing it with what universities teach (Stanford's CS224N and CS231n, the contents of *Mathematics for
Machine Learning*) and with what Google's Machine Learning Crash Course asks for first.

## Writing order

1. The ten AI courses are finished, from **How AI works** to **MLOps**, all to the same standard. Three of them follow one made-up
   example from the first lesson to the last: an online shop (AI engineering), a bakery (MLOps) and a hotel (fine-tuning, in
   Large language models). Their files are in `public/lessons/`.
2. **Python from zero** is finished: 58 lessons in eleven parts, on Python 3.15, with one thread all the way through (Ana, who keeps
   the times of a Saturday run). Its code needs that version: run `scripts/run-code.py` with a Python 3.15 that has the libraries of
   its last parts (pytest, polars, httpx, fastapi).
3. **How the web works** is in the archive (docs/admin.md). Next are **Git**, **SQL**, **System design** and **Security**, each finished before
   the next goes out.

## Adding a lesson

Use the Studio or Claude (docs/admin.md), or by hand:

1. Write `content/lessons/<slug>.mdx` with its `meta` (title, line, picture, words, seo, description, question, answer, learn,
   template, minutes, level, published), and its drawings in `content/drawings/<slug>.json`,
   with at least a `hero` and a `card`.
2. In the course's file, replace the planned slot (`{ "planned", "question" }`) with the slug.
3. Add any new words to `content/glossary.json`.
