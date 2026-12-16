# CURRICULUM.md

How every course here is shaped, and the order they're meant to be taken in. The routes themselves (every module,
lesson and planned lesson, with the question each one answers) live in [`lib/courses.ts`](lib/courses.ts). They're
data, so the site, the course pages, the map and this file can't drift apart. The rules for writing a single lesson
are the house rules in [`lib/principles.ts`](lib/principles.ts), shown on [/about](https://catchtheerror.com/about#how).

## The shape of a course

- **3 or 4 modules, each a short arc of 2 to 4 lessons.** A module ends somewhere: after it, you can do one new
  thing. Its one-line blurb says what that thing is.
- **One question per lesson.** A lesson is planned when its question is written, not its title. If the question
  doesn't make you curious, the lesson isn't ready to be written. Planned lessons show their question on the course
  page, so the route is visible before the lessons exist.
- **Under ten minutes per lesson.** If it runs longer, it's two lessons.
- **Concrete before abstract.** Each module opens with something you've seen happen (a page loading, a bill, a
  conflict) and only then names the parts.
- **Every course says three things up front:** who it's for, what you need before starting, and three things you
  can do by the end. Those three outcomes are the test: every lesson has to serve at least one of them.
- **Each lesson has a lab or a diagram you can touch,** and ends with one check question and its sources.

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
- **Security** and **System design** build on the web course and say so on their pages.

The suggested first path on [/learn](https://catchtheerror.com/learn) is six lessons across the two open courses.

## Courses

| # | Course | Modules | For | Status |
| - | ------ | ------- | --- | ------ |
| 01 | How the web works | From address to page · Talking HTTP · Inside the browser | New developers, and anyone who works next to them | open |
| 02 | AI from the ground up | How models read · Judging what you're shown · Building safely | Anyone who uses AI tools | open |
| 03 | Git without fear | What Git stores · Working with others · Undoing things | Anyone who has copied a Git command and hoped | planned |
| 04 | Security for builders | Secrets · Access · Attacks | Developers and founders without a security team | planned |
| 05 | System design, plainly | One machine · Many machines · When things break | Developers who want to understand the machine around their code | planned |

## Writing order

1. Finish the open courses' first modules, so each has a complete arc (web: DNS, TLS; AI: next-token prediction,
   context windows).
2. Open Git with its first module: it needs no other course, so it widens the library fastest.
3. Then Security module 1 and System design module 1, once the web course's first two modules are complete.

## Adding a lesson

1. Write `content/lessons/<slug>.mdx` with its `meta` (title, description, question, myth, outcomes, minutes, level,
   published).
2. Import it in `lib/courses.ts` and add it to `WRITTEN`.
3. Replace the planned slot (`{ soon, q }`) in its module with the slug. The planned question becomes the lesson's
   `question`.
4. Give it a cover in `components/Cover.tsx`, and link any new terms from `lib/glossary.ts`.
