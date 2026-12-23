# Writing a lesson

For whoever writes the next one, person or AI. The kinds of lesson are in `TEMPLATES`, and every block
with an example is in `BLOCKS` (both in `lib/lesson-rules.ts`). This is what those can't tell you. Read
[derivatives](../content/lessons/derivatives.mdx) first: it's the standard.

## Who's reading

Somebody clever who doesn't know this yet, on a phone, in any country. A search or a friend's link brought them here, so they
may not have read the lesson before. They decide in about ten seconds whether to stay. They should finish and be able to do
something they couldn't.

## Start on the topic

The first paragraph says what the thing is and what it does for you, in two to four plain sentences. The name of the thing is
in the first or second sentence, in bold. That's the whole trick to keeping people: they see at once that they're in the right
place and that somebody is going to explain it.

- **No warm-up.** No date, no news story, no “imagine”, no question to the reader, no list of what they'll learn, no reading time.
- **Something to look at or do comes early**, inside the first 150 words after the opening if the topic allows it.
- **Don't open two lessons in a row the same way.** Ways in that work: say what it does (“A derivative is a speed”). Show two
  outputs side by side and name what changed. Give a number from our own model that looks wrong. Run three lines of code and look
  at what came out. Take the thing the last lesson couldn't do.

## Teach it the way the subject wants

One method for every subject is why courses feel dead. Each part has its own:

| Part | How it goes |
| --- | --- |
| How a chatbot writes | Follow one sentence all the way through the machine. Show it doing the thing, then name the thing. |
| Probability and loss | Count real things first. Turn the counts into a number. The formula comes last, as shorthand for what you just did. |
| Calculus and training | Move one thing by hand and watch one number. When the hand knows it, write the symbols. |
| Neural networks | Build it a piece at a time. Each piece is there because the last version failed at something you saw. |
| PyTorch | Run it, change one thing, say what will happen, run it again. Start from the error message people really get. |
| Computer vision | Picture first, always. Look at what the network got, then at what it made of it. |
| TensorFlow | A program that works, whole. Then take it apart line by line. |
| Attention and transformers | One sentence stays on the page, and each step does one thing to it. |
| Large language models | Start from a size or a cost that sounds impossible and show the trick that made it possible. What did it give up? |
| Fine-tuning | Before and after, side by side, on the same prompt. Then the settings that got you there. |
| Reinforcement learning | Watch the agent do something. Work out the rule it's following. Then write the rule. |
| Testing and research | Somebody claims a number. Check it. The reader leaves harder to fool. |
| Agents, tools and safety | Read one run step by step, like a log. Find the step where it went wrong and close the hole. |
| MLOps | Break it the way it breaks at work. Then the tool that would have stopped it, with the commands. |
| Running models in production | Follow one request from the click to the answer. Then a thousand at once. |
| The web | Read the real messages. You're the server, then you're the browser. |

## The voice

Write like the best article you've read on something hard: one person who knows it well, telling another one, plainly.

- **Use the real word.** Start from something everyday, then give the proper name in bold, then use the proper name. “Blame” can
  explain a gradient; it can't replace it. Somebody learning this for a job has to know what their colleagues call it.
- **Point first.** The first sentence of a paragraph carries it. Two to five sentences, one idea.
- **Talk.** Read it out loud. If you wouldn't say it to a friend across a table, rewrite it. Contractions, short words, and
  sentences of different lengths: a run of tiny ones is as tiring as a run of long ones.
- **One line to keep.** Somewhere in the lesson is one sentence short and true enough to remember next year (“Nudge, measure,
  divide.”). It sits in the text where it's earned, in ordinary type. One. Not one a section.
- **Concrete beats clever.** Real names, real numbers, things you can picture. A comparison has to explain something; if it's
  only there to be charming, it goes. No jokes for their own sake.
- **Say it straight.** No riddles, no holding back a word to be coy. Numbers and grids don't have feelings.
- **Tell them where to look.** Before a picture or a tool, what it is. After it, what they should have seen.
- **Never sound like a machine:** no “not just X but Y”, no lists of three for the rhythm, no em dashes at all, no question
  answered by its own next sentence, no “Here's the thing”, no two neighbouring sentences built the same way for effect, none of
  the words in `VOICE` in `scripts/check-lesson.mjs`.
- British spelling, curly quotes and apostrophes (’ “ ”), a true minus (−) in text, numbers as people write them (1,280).
- For everybody, everywhere: no example that needs one country's shops, sports, schools, politicians or money.

## The shape

Title, one line under it, then the text. No boxes: `RETIRED` in `lib/lesson-rules.ts` lists the ones we've dropped. What they
used to say goes in the text, where the reader is already looking.

- **The title** names the topic with the word people search for and says what you'll get: “How softmax turns scores into
  probabilities”. Up to 60 characters. The `short` title is the topic alone, for menus.
- **The description** is the line under the title. It says what the thing is and what you'll do with it, and doesn't repeat the
  title or the first paragraph.
- **Every heading** says what its section teaches: “Read a Jacobian: one row per output, one column per input”. Read down the
  headings alone and you should have the lesson. The page numbers them.
- **Two or three visuals**, at least one the reader can move. The visual carries the explanation and the text says what to look
  at. If a paragraph describes something that could be shown, show it.
- **The mistake everybody makes** is worth a paragraph at the moment they'd make it: what people think, why it's reasonable, what
  happens instead.
- **Where it's used at work** goes next to the idea it's about: who does this, and the one tip that saves an afternoon.
- **A worked example** beats a test question. Put the numbers in, get the answer, say what you'd do about it.
- **The end** says what this still can't do, so the next lesson has a reason to exist. Two or three sentences. No summary, no
  well done, no list of links.

Three to six `##` headings, about 600 to 1,100 words, three to seven minutes. One question for each lesson: if you're explaining
a second idea, it belongs to another lesson, so link to it.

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
it, use it: `dinosaurs.txt` has the 1,280 names (one a line, lower case, at `/lessons/dinosaurs.txt`). Every score in the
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
- **A promise in `learn` that the page doesn't keep.**
- **Two lessons that disagree.** Search for the number or the claim in the lessons before and after.
