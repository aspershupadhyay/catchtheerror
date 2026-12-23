# Writing a lesson

For whoever writes the next one, person or AI. The kinds of lesson are in `TEMPLATES`, and every block
with an example is in `BLOCKS` (both in `lib/lesson-rules.ts`). This is what those can't tell you. Read
[derivatives](../content/lessons/derivatives.mdx) first, then [Docker](../content/lessons/docker-containers.mdx): one is maths and
one is a tool, and they're built the same way.

## Who's reading

Somebody clever who doesn't know this yet, on a phone, in any country. A search or a friend's link brought them here, so they
may not have read the lesson before. They decide in about ten seconds whether to stay. They should finish and be able to do
something they couldn't.

## One example, all the way through

This is the most important rule, and the one our first 127 lessons broke: they used about six examples each, so nobody could hold
on to any of them.

- **Pick one thing from ordinary life before you write a word.** A taxi fare, a car at the lights, a café's orders, a walk through
  a city. Somebody of fourteen, in any country, has to know it already.
- **It has to really work like the thing you're teaching,** in every section. Try the numbers first. If you need a second
  example halfway down, the first one was wrong.
- **Never explain AI with AI.** No chatbots, no GPT, unless the lesson is about them. “Where AI uses it” comes near the end, when
  the idea already stands.
- **Small whole numbers.** 3 to start and 2 a kilometre, not 3.47. The reader does the sum in their head.

## The shape

Every lesson has the same bones, so people know where they are. What goes on them depends on the subject.

1. **The title: the topic, and nothing else.** “Derivatives”, “Docker”. No “how”, no “why”, no promise. Up to 34 characters.
   What people type into a search engine goes in `seo`, which only search results show.
2. **The line under it:** one plain sentence saying what it is. “How fast something is changing, right now.”
3. **The picture** (`lib/pictures/`): the example, drawn. Somebody who reads nothing else should get the idea from it. Under it,
   `picture` says what's going on in it.
4. **The first paragraph:** what the thing is, in two sentences, its name in bold. No date, no story, no question, no “imagine”.
5. **The example, in words.** What's happening, and what we want to find out.
6. **By hand,** with the small numbers, in a table if there's more than one step.
7. **Then the formula or the proper name,** as a short way to write what they just did. Say how to read it out loud.
8. **In code,** short, printing the same numbers they got by hand.
9. **Where AI uses it.** Two or three short paragraphs. In a lesson on a tool: where it's used.
10. **Common mistakes.** Two or three, each with what to do instead.
11. **In short.** Three lines. Somebody coming back next month reads only these.
12. **Your turn** (`Try` with an `Answer` in it). Three problems, easy to harder, each answer worked out in full. One of them
    uses the idea somewhere new.
13. **Words.** The page adds it from `words` in the settings: 3 to 10 entries from `lib/glossary.ts`, in the order they came up.

Leave out a step when the topic hasn't got one (Docker has no formula). Don't change the order.

Headings are a few plain words that say what happens there: “Work out one bill”, “In code”. The page numbers them. About 900 to
1,300 words with the code, which is four to six minutes. One idea for each lesson: if you're explaining a second one, it belongs
to another lesson, so link to it.

## Fit it to the subject

The bones stay, and what does the teaching changes:

| Part | What does the teaching |
| --- | --- |
| How a chatbot writes | One message, followed all the way through. |
| Probability and loss | Count real things, then turn the counts into a number. |
| Calculus and training | Move one thing by hand and watch one number. |
| Neural networks | Build it a piece at a time. Each piece fixes something you saw go wrong. |
| PyTorch | Run it, change one thing, say what will happen, run it again. |
| Computer vision | The picture first, then what the network made of it. |
| TensorFlow | A program that works, whole. Then take it apart. |
| Attention and transformers | One sentence stays on the page, and each step does one thing to it. |
| Large language models | A size or a cost, and the trick that made it possible. What did it give up? |
| Fine-tuning | Before and after, side by side. Then the settings that got you there. |
| Reinforcement learning | Watch somebody learn it by trying. Then write down the rule. |
| Testing and research | Somebody claims a number. Check it. |
| Agents, tools and safety | Read one run step by step, like a log. Find where it went wrong. |
| MLOps, and running models | Break it the way it breaks at work. Then the tool that stops it, with the commands. |
| The web | Read the real messages. You're the server, then you're the browser. |

## The voice

Write like the best article you've read on something hard: one person who knows it well, telling another one, plainly.

- **Use the real word.** Start from something everyday, then give the proper name in bold, then use the proper name. “Blame” can
  explain a gradient; it can't replace it. Somebody learning this for a job has to know what their colleagues call it.
- **Point first.** The first sentence of a paragraph carries it. Two to five sentences, one idea.
- **Talk.** Read it out loud. If you wouldn't say it to a friend across a table, rewrite it. Contractions, short words, and
  sentences of different lengths: a run of tiny ones is as tiring as a run of long ones.
- **Concrete beats clever.** Real names, real numbers, things you can picture. A comparison has to explain something; if it's
  only there to be charming, it goes. No jokes for their own sake.
- **Say it straight.** No riddles, no holding back a word to be coy. Numbers and grids don't have feelings.
- **Tell them where to look.** Before a picture or a tool, what it is. After it, what they should have seen.
- **Never sound like a machine:** no “not just X but Y”, no lists of three for the rhythm, no em dashes at all, no question
  answered by its own next sentence, no “Here's the thing”, no two neighbouring sentences built the same way for effect, none of
  the words in `VOICE` in `scripts/check-lesson.mjs`.
- British spelling, curly quotes and apostrophes (’ “ ”), a true minus (−) in text, numbers as people write them (1,280).
- For everybody, everywhere: no example that needs one country's shops, sports, schools, politicians or money.

## The picture

One for each lesson, in the file for its part in `lib/pictures/`, under the lesson's slug. It's on the lesson page, on the card you
get when you rest on the lesson in a contents list, and on the image people see when they share it.

- It shows the lesson's own example, with the lesson's own numbers. Not a symbol for the subject.
- Few words, and each at least 14 on a sheet 400 wide: on the card it's drawn at three quarters of that.
- Blue is the thing to look at, red is what goes wrong or the answer. One or two colours are enough.
- `lib/pictures/things.ts` has things to reuse (a person, a car, a phone, a laptop). `npx vitest run
  tests/unit/design-rules.test.ts` checks that it's whole and stays on its sheet.

## The true parts

We're the source. The page doesn't quote people or list references, so everything on it has to stand up by itself.

- **Never invent anything.** No made-up numbers, quotes, people, dates, studies or customers. A made-up *example* (scores for
  four words) is fine when the page says it's made up.
- **Numbers we can work out, we work out.** Run it, and say what you ran it on: “We ran this on GPT-2 small.”
- **Facts from elsewhere** are plain, settled ones the reader could look up in a minute: who made a model and how big it is, when
  a method appeared. If a claim only holds because one paper says so, leave it out or test it ourselves.
- **If people who are good at this disagree, say so.** If something changed lately, say when you mean.
- **Licences are different.** A photo or a data set whose licence asks for a name gets one, in the picture's `credit`.

## Code

- It runs as it is, from the top, on an ordinary computer without a graphics card, in under half a minute. What's under it is
  what it really printed: `python scripts/run-code.py <slug>` checks.
- 25 lines or fewer in a block, 66 characters or fewer in a line. Two or three small blocks beat a big one. Print a few
  short lines, not a wall.
- Names that read like words. One comment where the reader would stop, none where they wouldn't.
- Use `mark=` to light the one or two lines the text is about.
- What can't be run here (a graphics card, a cloud account) says so in the text and has `run=no` on the fence.
- `seed` everything random. Round what you print so it's the same on another machine.

## The small AI

The AI course is about one small AI that writes dinosaur names, and it gets better from part to part. When a lesson can use
it without a second example getting in the way, use it: `dinosaurs.txt` has the 1,280 names (one a line, lower case, at `/lessons/dinosaurs.txt`). Every score in the
course is measured the same way, so they can be compared:

```python
names = open("dinosaurs.txt").read().split()
hidden = names[9::10]                                      # 128 names nobody trains on
seen = [n for i, n in enumerate(names) if i % 10 != 9]     # the other 1,152
```

27 symbols: `.` for the start and the end, then a to z. The score is the average of −ln(chance given to the right symbol)
over the hidden names, the final `.` included. Lower is better.

| The AI | Score on hidden names | Where |
| --- | --- | --- |
| No idea at all | 3.296 | Loss |
| Counts letters | 2.833 | Loss |
| Counts, looks back one letter | 2.253 | Loss |
| Counts, looks back two (the best simple counting does, and the score most lessons compare with) | 2.020 | Loss |
| Counts, looks back three | 2.131 | Loss |
| Counts, and blends what it knows from looking back three, two, one and none | 1.805, a tie with the small network | Writing an AI paper |
| One layer, trained instead of counted, looks back one | about 2.25 | The training loop |
| A small network, looks back three, 3,571 numbers | about 1.86, or 1.80 trained longer with a learning rate that shrinks to zero | Neural networks, A full PyTorch workflow |
| A tiny transformer, 104,731 numbers | about 1.81 at its best, level with the small network, then it memorises | Build a tiny GPT |
| The same idea, after reading 88,331 other animals and no dinosaurs | 1.875 | Pretraining |
| … then fine-tuned on the 1,152 dinosaurs | 1.570 | Fine-tuning |

## Before it goes in

A code box with a name (`file=score.py`) is a file the reader saves, and later boxes can import it. A box that only runs with an
earlier one above it says `after=score.py`: the page then shows "below score.py" and the checker runs the two together. Without it, the
reader gets an error the first time they try.

`node --no-warnings scripts/check-lesson.mjs --links <slug>` (the rules, the voice, the links), `python scripts/run-code.py
<slug>` (the code), `npx vitest run tests/unit/lessons-draw.test.ts` (it draws), then look at it on a phone and on a desktop,
in light and dark.

Then have somebody who didn't write it read it, start to finish, looking for these. They're what a review of all 130 lessons kept
finding after the writer thought each one was done:

- **A line that says more than the page showed.** One run isn't a law, and one example isn't “most”. Check it against the table
  above it.
- **A rule of thumb nobody tried.** Follow the advice on our own small AI and see if it works there.
- **A nickname that never turns into the real word.** List what a colleague would call each thing (parameter, validation set,
  overfitting, checkpoint) and check that each one is on the page.
- **A number you can't get to.** For every number, could the reader work it out from what's on the page, or see where it was measured?
- **Code with a line nobody explains,** above all the marked lines.
- **A second example that crept in.** Read down the page and list the things it talks about. There should be one.
- **A promise in `learn` that the page doesn't keep.**
- **Two lessons that disagree.** Search for the number or the claim in the lessons before and after.
