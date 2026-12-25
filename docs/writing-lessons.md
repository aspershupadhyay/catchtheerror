# Writing a lesson

For whoever writes the next one, person or AI. The kinds of lesson are in `TEMPLATES`, and every block
with an example is in `BLOCKS` (both in `lib/lesson-rules.ts`). This is what those can't tell you. Read
[Tokens](../content/lessons/tokens.mdx) first, with [its drawings](../content/drawings/tokens.json): it's the standard. Only
the two lessons of the archived web course are still in the older shape, so don't copy those.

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

A lesson is one story with a drawing every hundred words or so. We learned it from the best explainer we know of, an article on how
screens work: 3,600 words, 30 drawings, six headings, no bullet points. It starts with the oldest screen, says what was wrong with
it, and every section fixes what the last one couldn't do.

1. **The title: the topic, and nothing else.** “Tokens”, “Docker”. No “how”, no “why”, no promise. Up to 34 characters. What people
   type into a search engine goes in `seo`, which only search results show.
2. **The line under it:** one plain sentence saying what it is.
3. **The hero drawing:** the whole idea in one picture, everything in it named. Somebody who only looks at this should get it.
   The page puts it under the title by itself, so don't put it in the text again on the first screen or two.
4. **Two short paragraphs.** What the thing is. Then what knowing it explains, so they know why they're here.
5. **The simplest thing that could work,** and how it breaks. Then the next thing, and how that breaks. The real thing is what's
   left, and by now they'd have invented it themselves.
6. **The whole thing, a piece at a time.** The hero comes back with one part in colour and the rest grey
   (`<Drawing name="hero" lit="pieces" />`), then what that part does, then a close-up. Then the next part.
7. **Code or a formula,** if somebody would really write it: once, short, giving numbers they've already seen by hand.
8. **Something to do, before halfway and again later:** a `Try` with its `Answer`, a tool, or a program. (Make the numbers in an answer
   bold: a reader can type theirs and have it checked. `<Answer words>` if a bold number isn't the answer.) Teach one idea, then let them
   use it before the next one comes. A Python program that runs in a browser gets a Run button by itself.
9. **An ending of its own.** Something they build, a surprise, a program to repair, a few problems, what's getting better. The last
   paragraph hands them to the next lesson. No summary.
10. **Words.** The page adds it from `words` in the settings: 3 to 10 of them, in the order the text explains them.

**No two neighbours alike.** By December 2026, 95 in 100 of our lessons ended on *Where it goes wrong* and *Your turn*, and by the third one
you could tell what was coming. Those stay as they are. For a new one, read the outlines on both sides first. Put a mistake in the section
where people make it, not in a list near the end. What a lesson says in its first lines doesn't change: what the thing **is**, plainly.
We tried saving that for later, and the first thing a reader asked was what it was.

- **Four to seven headings,** each a few plain words for what's in the section. No numbers, no questions.
- **No bullet points in the story,** no bold labels, one table at most. Paragraphs of two to five sentences.
- **Every new word** is explained where it turns up, in ordinary words first, with `<Term id="…">` round it. It gets a small number,
  and its meaning beside it when you point at it.
- 1,000 to 1,500 words, five to eight minutes. A second idea belongs to another lesson, so link to it.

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

## The drawings

They're content, like the text: lists of instructions in `content/drawings/<slug>.json`, drawn by one engine (`lib/drawings/`). So a
lesson, drawings and all, can be written in the Studio or through the MCP server, and never needs code. `KINDS` in
`lib/drawings/check.ts` is the whole language, with one of everything to copy. The Studio shows a drawing as you type it, and
`preview_drawing` sends Claude a picture of it.

- **Ten to fourteen for a lesson,** never more than three paragraphs without one. The text says one thing, the drawing shows it, the
  text goes on. It never says “as you can see”.
- **Give each one a `say`:** the one sentence that's typed under it when a reader opens it. Say what to notice, not what it is, in at most 110
  characters. It isn't on the page.
- **Everything is said in the drawing:** no title over it, no caption under it on the page. Names go beside things, with a thin line (`note`).
- **One thing, drawn the same way every time.** The message in the first drawing is the message in the last.
- **A colour means one thing** in the whole lesson. Red is only for something gone wrong. Grey is for what isn't the point.
- **Too small to see?** Put a `glass` over it. **Made of layers?** Use `layers`, and lift one out at a time.
- **Two layouts:** `wide` is 720 across and `narrow`, for a phone, is 360. A unit is a pixel, so words are the size you say: 17 to 20
  for most, never under 14.
- **Two that every lesson has:** `hero` is the big one at the top. `card` is small, 400 across, for the contents lists and for the
  picture people see when they share the lesson.

The two web lessons that haven't been rebuilt still have one picture each, in code, in `lib/pictures/`. Don't add to those.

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
- In the text itself, `{` and `<` belong in backticks. Outside them the page can't be built, or shows something else: `{3 * 5}` turns
  into 15. The checker finds them.
- What can't be run here (a graphics card, a cloud account) says so in the text and has `run=no` on the fence.
- `seed` everything random. Round what you print so it's the same on another machine.

## The small AI

One small AI that writes dinosaur names runs through the AI courses, and it gets better from Deep learning to Large language models. When a lesson can use
it without a second example getting in the way, use it: `dinosaurs.txt` has the 1,280 names (one a line, lower case, at `/lessons/dinosaurs.txt`). Every score in
them is measured the same way, so they can be compared:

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
| A small network, looks back three, 3,571 numbers | about 1.86, or 1.80 trained longer with a learning rate that shrinks to zero | The training loop |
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
