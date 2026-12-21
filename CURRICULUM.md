# CURRICULUM.md

How every course here is shaped, and the order they're meant to be taken in. The routes themselves (every module,
lesson and planned lesson, with the question each one answers) live in [`lib/courses.ts`](lib/courses.ts). They're
data, so the site, the course pages, the map and this file can't drift apart. The rules for writing a single lesson
are the house rules in [`lib/principles.ts`](lib/principles.ts), shown on [/about](https://catchtheerror.com/about#how).

## The shape of a course

- **A path from basic to advanced.** Parts run in the order you'd learn them: each one assumes only the parts before
  it. Up to 16 parts of up to 16 lessons (`PLAN_LIMITS` in `lib/content-schema.ts`). A part's one-line blurb says
  what you can do after it.
- **Short, plain titles.** A lesson's title is its topic, the way you'd say it: "Tokens", "Gradients", "How DNS
  works". 32 characters at most (`TITLE_MAX`). The question carries the hook, not the title.
- **One question per lesson.** A lesson is planned when its question is written. If the question doesn't make you
  curious, the lesson isn't ready to be written.
- **What's written is what's offered.** The course pages, search and the menu show a part once it has a written lesson
  and a course once it has a part. The one place that shows the full plan is the pile of books on the home page, where
  parts with nothing to read yet are in pencil, unwritten lessons aren't links, and the count of each is stated.
- **About ten minutes per lesson.** If it runs longer, it's two lessons.
- **Concrete before abstract.** Each lesson opens with something you've seen happen, and only then names the parts.
- **Each lesson has something to touch:** a chart, a lab or a worked example, and ends with one check question and
  its sources.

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
| 02 | AI from the ground up | The maths you need · Core intuitions · Tensors in code · A network from scratch · Networks that see · More with TensorFlow · How models read · Transformers · Training a language model · Real models, rebuilt · Fine-tuning · Reinforcement learning · Judging models · Agents and safety · From notebook to pipeline · Shipping models | 125 | 5 written |
| 03 | Git without fear | What Git stores · Working with others · Undoing things | 8 | hidden |
| 04 | Security for builders | Secrets · Access · Attacks | 8 | hidden |
| 05 | System design, plainly | One machine · Many machines · When things break | 9 | hidden |

The AI course runs from the maths under every model (functions, derivatives, vectors, gradients) through networks
written by hand, vision, transformers and a small GPT, to rebuilding published models, fine-tuning, reinforcement
learning, evaluation, agents and running models in production. It covers what paid AI research courses cover, in our
own order and our own words, and it's free. The five lessons already written sit in their places along that path.

## Writing order

1. AI, part 1 (The maths you need), from the top: every later part leans on it, and each lesson stands on its own.
2. Then AI part 2 and the web course's first part (How DNS works, The padlock), so both open courses have a complete
   first arc.
3. Git, Security and System design open when their first part is written.

## Adding a lesson

1. Write `content/lessons/<slug>.mdx` with its `meta` (title, description, question, myth, minutes, level,
   published).
2. Import it in `lib/courses.ts` and add it to `WRITTEN`.
3. Replace the planned slot (`{ soon, q }`) in its module with the slug. The planned question becomes the lesson's
   `question`.
4. Give it a cover in `components/Cover.tsx`, and link any new terms from `lib/glossary.ts`.
