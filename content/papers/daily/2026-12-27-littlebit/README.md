# LittleBit

Shrinks a chatbot by keeping mostly plus and minus signs in place of its numbers.

**LittleBit: Ultra Low-Bit Quantization via Latent Factorization**  
Banseok Lee, Dongkyu Kim, Youngcheon You, Youngmin Kim · NeurIPS 2025 · arXiv 2506.13771v5

[Read it on catchtheerror.com](https://catchtheerror.com/papers/daily/littlebit) · [Original paper](https://arxiv.org/abs/2506.13771v5) · [PDF with the drawings](explained.pdf)

Inside a chatbot is a large language model: billions of numbers, called weights, set out in big tables. Each number usually takes 16 bits, and a bit is the smallest thing a computer can store, one yes or one no. Using fewer bits is called quantization, and this paper gets down to about a tenth of a bit for each number. A version of Llama 2 with 13 billion numbers goes from 26 GB to less than 1 GB.

A tenth of a yes sounds impossible. It works because the numbers themselves are thrown away. What’s kept is a much shorter recipe, made mostly of pluses and minuses, and it does nearly the same job.

*Drawing: On the left, a table of 25 ordinary numbers that take 16 bits each. On the right, two thin tables of plus and minus signs that stand in for it, one tall and one wide, at one bit for each sign.*

## Four friends and four snacks

Leave the chatbot for a minute. Four friends score four snacks, from −3 for “yuck” to 3 for “yes please”. That’s a table of 16 numbers. (We made them up.)

*Drawing: A table of made-up scores. Ana gives cake 1, biscuit 3, carrot −1 and cheese −3. Ben gives 3, 1, −3 and −1. Chi gives −3, −1, 3 and 1. Dev gives −1, −3, 1 and 3.*

You could write down all 16. But two questions explain the whole table: is it sweet, and is it crunchy? Give every friend a plus for each one they like and a minus for each one they don’t. Give every snack a plus or a minus too. Cake is sweet and soft, so it gets a plus and then a minus.

*Drawing: Plus and minus signs for each friend and each snack. For sweet and crunchy: Ana plus plus, Ben plus minus, Chi minus plus, Dev minus minus. Cake plus minus, biscuit plus plus, carrot minus plus, cheese minus minus.*

Now you can work out any score. If the two signs for sweet are the same, add 2. If they’re different, take 2 away. Then do it again for crunchy, with 1 in place of 2. Two minuses count as the same: Ben doesn’t want crunch, cake hasn’t got any, and he gives it a 3.

*Drawing: How Ana’s score for cake is worked out. For sweet, she has a plus and cake has a plus: the same, so add 2. For crunchy, she has a plus and cake has a minus: different, so take away 1. The total is 1.*

```
2 × (+1 × +1) + 1 × (+1 × −1) = 1
```

## Less than one bit each

Swapping a big table for two thin ones is called low-rank factorization, and keeping only the signs is called binarization. It works on a chatbot’s tables because they have patterns in them too. Nobody tells the computer which questions to ask. It finds its own, and they don’t come with names like sweet and crunchy.

The bigger the table, the more you save. Say 1,000 friends score 1,000 snacks, which is a million scores. With 50 questions, every friend and every snack needs 50 signs, and that makes 100,000. A sign fits in one bit. So it’s 100,000 bits for a million numbers, a tenth of a bit each.

*Drawing: A square table for 1,000 friends and 1,000 snacks holds 1,000,000 scores. Two thin strips beside it, each 1,000 by 50, hold 50,000 signs each: 100,000 bits altogether.*

## A few real numbers for the sizes

A sign says which way a score goes, and nothing about how far. So LittleBit also keeps a few ordinary 16-bit numbers, called scales. There’s one for every row, because some friends feel strongly about all food. There’s one for every column, for the snacks nobody is neutral about. And there’s one for every question: sweet counted for 2 and crunchy for 1.

*Drawing: The two thin tables of signs with their scales: a column of numbers with one for each friend, two numbers for the questions, 2 for sweet and 1 for crunchy, and a row of numbers with one for each snack.*

Scales for rows and columns came from earlier work, and the one for each question is what this paper adds. They all count towards the total. With a million scores they’d turn our 0.1 bits into 0.13.

## A second go at the mistakes

Two questions won’t always be enough. Suppose Ana’s real scores were 2, 2, 0 and −4. The signs give 1, 3, −1 and −3, so every one of them is off by 1.

*Drawing: Ana’s real scores are 2, 2, 0 and −4. The first set of signs gives 1, 3, −1 and −3. What’s left over is plus 1, minus 1, plus 1, minus 1, which a second set of signs can copy.*

Those leftovers have a pattern as well. So LittleBit makes a second set of signs and scales whose only job is to copy what the first set got wrong, and adds the two together. The authors call this residual compensation, because a residual is what’s left over.

It doesn’t take more room. The same bits are shared out between the two sets, so each one asks fewer questions. For a real table with 45 million numbers, at a tenth of a bit, that’s 133 questions in the first set and 133 in the second. On the smallest model they tried, sharing helped at every size but the tiniest. At a tenth of a bit, one set on its own did better.

## Learning from the big one

The signs need a good place to start. A piece of maths called singular value decomposition splits any table into two thin ones, as closely as it can be done. Those still hold ordinary numbers. LittleBit copies their signs, and uses their sizes to set the scales. The authors call this start Dual-SVID.

Then it practises. The full-size model is the teacher and the small one is the pupil. Both read the same text, and wherever the pupil’s guess at the next word, or its working on the way there, differs from the teacher’s, the pupil is put right a little. That’s knowledge distillation. The pupil practises with its signs already in place, which is called quantization-aware training.

One thing gets in the way. A computer learns by asking what would happen if it pushed a number a tiny bit. Push a sign a tiny bit and nothing happens, until all at once it flips. So when it works out which way to push, LittleBit treats the jump as a very steep ramp. The authors call that SmoothSign.

*Drawing: Two pictures of the same jump from minus to plus. On the left, the real one, straight up like a stair. On the right, a very steep ramp, which has a slope all the way up.*

## How well it still guesses

The usual mark for this is perplexity: roughly how many words the model is torn between when it guesses the next one. Lower is better. Llama 2 with 7 billion numbers gets 5.5 at full size. LittleBit’s version gets 10.5 at 0.55 bits and 15.9 at 0.1.

*Drawing: Perplexity of Llama 2 with 7 billion numbers. LittleBit: 15.9 at 0.1 bits, 12.0 at 0.3, 10.5 at 0.55, 9.9 at 0.7, 9.5 at 0.8 and 9.1 at 1 bit. STBLLM: 30.7 at 0.55, 19.2 at 0.7 and 13.8 at 0.8. The full-size model gets 5.5.*

STBLLM, the best method before it at under one bit, gets 19.2 with 0.7 bits, and that’s seven times as much room. At 0.3 bits it falls apart, at about 1,800. The authors think 0.3 to 0.55 bits is the best trade for LittleBit. Under that, it gets worse quickly.

## Smaller and faster

At a tenth of a bit, the model with 13 billion numbers shrinks 31 times.

*Drawing: Llama 2 with 13 billion numbers takes 26.06 GB at full size and 0.84 GB after LittleBit at a tenth of a bit.*

You might expect 160, because 16 ÷ 0.1 is 160. But the first table, which turns words into numbers, and the last, which turns numbers back into words, stay at full size. In the model with 7 billion numbers those two are about 0.5 of the 0.63 GB that’s left. (That’s our own sum.)

While it writes, a chatbot also keeps notes on every word so far, called the KV cache. Some of the tables make those notes, and thinner tables make shorter notes: about 21 times shorter at a tenth of a bit, by the authors’ estimate.

It’s quicker too. Multiplying by a plus or a minus only means keeping a number’s sign or flipping it. One big table ran 11.6 times faster. A whole model with 7 billion numbers wrote 203 pieces of words a second where it used to write 83.

*Drawing: How many times faster at a tenth of a bit: one big table 11.6 times, a whole model writing text 2.5 times.*

## The catch

A smaller model knows less. On seven tests of common sense, the full model with 7 billion numbers gets 63 answers in 100 right. LittleBit gets 45 at 0.3 bits. Somebody ticking boxes at random would get about 36, by our own sum, and that’s also what STBLLM gets at 0.3.

*Drawing: Right answers out of 100 on seven tests of common sense: 63 for the full-size model, 45 for LittleBit at 0.3 bits, and about 36 for somebody guessing.*

At a tenth of a bit it still writes smooth sentences, and some of them are wrong. The authors print one that calls the Mona Lisa a statue, and one that says computer science is the study of the human mind.

The race wasn’t quite even, either. LittleBit got to practise with a teacher, and STBLLM didn’t practise. Against two methods that did, at 1 bit, LittleBit came out a little behind: 9.1 against 8.4 and 7.7. And with a model called Phi-4 at 0.55 bits, STBLLM did better on the common sense tests, 54.2 to 52.3.

All that practice is heavy work. Most of the models needed four big graphics cards and the largest needed 32, and the authors say they didn’t have the machines to do it for 70 billion numbers. The speeds were measured on a data-centre card as well. A model this small would fit on a phone, but nobody runs one on a phone in this paper.

## Words used here

- **Bit.** One yes or one no, the smallest thing a computer stores. A plus or a minus fits in one.
- **Weight.** One of the numbers inside a model. “Bits per weight” is how many bits are kept for each.
- **Quantization.** Storing a model’s numbers with fewer bits, so that it takes less room.
- **Low-rank factorization.** Swapping a big table for two thin ones that multiply back to nearly the same thing.
- **Binarization.** Keeping only the sign of a number, +1 or −1.
- **Scale.** An ordinary number that gives the signs their size back.
- **Residual.** What’s left over when you take a guess away from the real thing.
- **Singular value decomposition.** A way to split any table into thin ones, as closely as it can be done.
- **Knowledge distillation.** Training a small model to give the answers a big one gives.
- **Quantization-aware training.** Training a model with its numbers already rounded, so that it learns to live with it.
- **Perplexity.** Roughly how many words a model is torn between when it guesses the next one. Lower is better.
- **KV cache.** The notes a chatbot keeps on every word so far, so that it needn’t read them all again.

## References

1. [Lee et al. (2026), arXiv v5](https://arxiv.org/abs/2506.13771v5)  
   The paper’s record and the exact version read here, dated 5 February 2026 and accepted at NeurIPS 2025.
2. [The thin tables, the signs and the scales (section 3.1)](https://arxiv.org/pdf/2506.13771v5#page=4)  
   How a table is split and binarized, the three kinds of scale, and Equation 5, which runs the model without building the big table again.
3. [Dual-SVID and residual compensation (sections 3.2 and 3.3)](https://arxiv.org/pdf/2506.13771v5#page=5)  
   Where the signs and scales start, and how the same bits are shared between two sets.
4. [How it was trained (section 4.1)](https://arxiv.org/pdf/2506.13771v5#page=6)  
   The teacher and the pupil, the text they read, and SmoothSign.
5. [Table 1: perplexity](https://arxiv.org/pdf/2506.13771v5#page=7)  
   Every mark quoted here, for eight models and six other methods, and which of them were trained.
6. [Table 2: tests of common sense](https://arxiv.org/pdf/2506.13771v5#page=8)  
   The seven tests one by one. The 36 for guessing is ours: three have two answers to choose from and four have about four.
7. [Tables 3 and 4: size and the KV cache](https://arxiv.org/pdf/2506.13771v5#page=9)  
   The sizes in GB, why it isn’t 160 times, the notes that get shorter, and Phi-4’s results against STBLLM.
8. [With and without the second set (Appendix B.1)](https://arxiv.org/pdf/2506.13771v5#page=16)  
   Where it helps, and the one size where it doesn’t.
9. [Counting the bits (Appendix D)](https://arxiv.org/pdf/2506.13771v5#page=19)  
   The sum behind “bits per weight”, with the scales in it, and the table that gets 133 questions twice.
10. [What it writes (Appendix F)](https://arxiv.org/pdf/2506.13771v5#page=21)  
   The Mona Lisa and computer science, in the model’s own words at 0.8, 0.55 and 0.1 bits.
11. [Training settings (Appendix G)](https://arxiv.org/pdf/2506.13771v5#page=22)  
   How much text, for how long, and on how many graphics cards.
12. [Speed and limits (Appendices H and I)](https://arxiv.org/pdf/2506.13771v5#page=24)  
   How fast one big table and a whole model run, on an A100 graphics card, and why there’s no trained 70-billion model.
13. [The authors’ code](https://github.com/SamsungLabs/LittleBit)  
   The repository named at the end of the paper’s summary.

---

Written by [Catch the Error](https://catchtheerror.com). The words and drawings are ours; the paper is its authors’ work.

