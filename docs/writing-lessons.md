# Writing a lesson

For whoever writes the next one, person or AI. The kinds of lesson and their parts are in `TEMPLATES`, and every block
with an example is in `BLOCKS` (both in `lib/lesson-rules.ts`). This is what those can't tell you. Read
[loss](../content/lessons/loss.mdx), [entropy](../content/lessons/entropy.mdx) and
[functions](../content/lessons/functions.mdx) first: they're the standard.

## Who's reading

Somebody clever who doesn't know this yet, on a phone, in any country. They came because a friend sent a link or a search
turned it up, so they may not have read the lesson before. They'll leave the moment it feels like school or like a machine
wrote it. They should finish and be able to do something they couldn't.

## The title and the outline

A reader decides from the title and the headings, so those have to make sense on their own.

- **The title** names the topic with the word people search for and says what you'll get: “How softmax turns scores into
  probabilities”, “How to read tensor shapes and fix shape errors”. Up to 60 characters. No bare jargon (“Jacobians”), no
  riddles, no jokes. The `short` title is the topic alone, for menus.
- **The description** is the line under the title: what the thing is and what you'll do with it, in one or two sentences. It
  doesn't repeat the title.
- **Every heading** says what its section teaches: “Read a Jacobian: one row per output, one column per input”, never “The
  bird and the taxi”. Read down the headings alone and you should have the lesson. The page numbers them and lists them at the
  top, so don't number them yourself.

## The voice

Write like the best article you've read on something hard: one person who knows it well, telling another one, plainly.

- **Say what it is, early.** The first paragraph after the story names the thing and says what it does in one plain sentence.
- **Use the real word.** Start from something everyday, then give the proper name in bold, then use the proper name. “Blame” can
  explain a gradient; it can't replace it. Somebody learning this for a job has to know what their colleagues call it.
- **Point first.** The first sentence of a paragraph carries it. Two to five sentences, one idea.
- **Talk.** Read it out loud. If you wouldn't say it to a friend across a table, rewrite it. Contractions, short words, and
  sentences of different lengths: a run of tiny ones is as tiring as a run of long ones.
- **Stop when you've said it.** No quip to close a paragraph, no motto, no summing up, no pep talk, no telling them what's coming.
- **Concrete beats clever.** Real names, real numbers, things you can picture. A comparison has to explain something; if it's
  only there to be charming, it goes.
- **Say it straight.** No riddles, no holding back a word to be coy. Numbers and grids don't have feelings. “Nobody” and
  “nothing” only when it's literally true.
- **Tell them where to look.** Before a picture or a tool, what it is. After it, what they should have seen.
- **Never sound like a machine:** no “not just X but Y”, no lists of three for the rhythm, no em dashes at all, no question
  answered by its own next sentence more than once, no “Here's the thing”, no two neighbouring sentences built the same way for
  effect, none of the words in `VOICE` in `scripts/check-lesson.mjs`.
- British spelling, curly quotes and apostrophes (’ “ ”), a true minus (−) in text, numbers as people write them (1,280).
- For everybody, everywhere: no example that needs one country's shops, sports, schools or money.

## The shape

The template gives the order. What each part has to do:

1. **Story.** Something that really happened because of this idea, with a person, a place or a number in it. Two short
   paragraphs. It ends where the reader wants to know why. Each story is used once in the course.
2. **A line or two that turns the story into the lesson's question.**
3. **Guess.** The reader commits before you explain. Make it about the thing itself, and make the wrong answers ones a
   sensible person would give. A number on a slider is best when there's a surprising number.
4. **See it.** Two or three visuals, at least one the reader can move. The visual carries the explanation and the text says
   what to look at. If a paragraph describes something that could be shown, show it.
5. **The idea to keep** (`Key`). One sentence, two at most, that they could repeat tomorrow.
6. **The wrong idea** (`Mistake`), in the words people really use, and why it's a reasonable thing to think.
7. **At work.** Who does this in a job and what they do on a Tuesday. One specific tip that saves somebody an afternoon.
8. **Quiz.** One question that needs the idea, not the vocabulary. The explanation teaches something too.
9. **Sources.** At least two, the original one where there is one.

Three to six `##` headings, about 700 to 1,100 words, five to eight minutes. One question for each lesson: if you're explaining a second idea, it belongs to another lesson, so link to it.

## The true parts

- **Never invent anything.** No made-up numbers, quotes, people, dates, studies or customers. If you can't find a source,
  leave it out. A made-up *example* (scores for four words) is fine when the page says it's made up.
- **Open the source and read the bit you're using.** A search result's summary isn't a source. Link to the page that says
  it: the paper, the company's own post, the court's own document.
- **Numbers we can work out, we work out.** Run it, and say what you ran it on.
- **If people who are good at this disagree, say so.** If something changed lately, say when you mean.
- **Quote exactly, briefly.**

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

- **A quiz that breaks its own page.** Try the marked answer on the lesson's own code and numbers. Then try to argue for each of the
  others, as worded.
- **A summary that says more than the page showed.** One run isn't a law, and one example isn't “most”. Check the key idea against
  the table above it and the box below it.
- **A rule of thumb nobody tried.** Follow the advice on our own small AI and see if it works there.
- **A nickname that never turns into the real word.** List what a colleague would call each thing (parameter, validation set,
  overfitting, checkpoint) and check that each one is on the page.
- **A number you can't get to.** For every number, could the reader work it out from what's on the page, or see where it was measured?
- **Code with a line nobody explains,** above all the marked lines.
- **A promise in `learn` that the page doesn't keep.**
- **Two lessons that disagree.** Search for the number or the claim in the lessons before and after.
