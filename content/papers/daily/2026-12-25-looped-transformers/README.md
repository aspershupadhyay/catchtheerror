# Looped transformers

One small layer, run again and again, does about as well as twelve on simple fitting problems.

**Looped Transformers are Better at Learning Learning Algorithms**  
Liu Yang, Kangwook Lee, Robert D. Nowak, Dimitris Papailiopoulos · ICLR 2024 · arXiv 2311.12424v3

[Read it on catchtheerror.com](https://catchtheerror.com/papers/daily/looped-transformers) · [Original paper](https://arxiv.org/abs/2311.12424v3) · [PDF with the drawings](explained.pdf)

A transformer is the kind of network inside a chatbot. It usually reads a question, passes it through a tall stack of layers once, and answers. This paper keeps just one layer and runs it over and over. On the fitting problems its authors tried, that one layer did about as well as twelve, with about a twelfth of the numbers to learn.

*Drawing: A usual transformer passes a question once through 12 layers, with 9.48 million parameters. A looped transformer runs one layer about 20 times, with 0.79 million parameters.*

## The problem they gave it

Picture a taxi that charges by the kilometre. You are not told the price. You are shown one ride: 3 km cost 6. Then you are asked what 5 km costs. You work out the price, 2 per km, and answer 10.

The model gets the same kind of puzzle. A question holds some examples and then one input with its answer missing. It was not trained on your rule. It has to work the rule out from the examples in front of it. That is called learning in context. In the paper each input is 20 numbers instead of one, and there are up to 40 examples.

## One step, repeated

There is a way to find the price without solving anything. Guess 0. See how far off the fare is. Move the guess a little in the right direction. Then do the very same thing again.

```
new guess = guess − 0.05 × 3 × (3 × guess − 6)
```

The first round takes you from 0 to 0.9, the next to 1.40, and each round after closes more of the gap to 2. This is gradient descent, and it is one small rule used many times.

*Drawing: Guesses for the price per km after each round: 0, then 0.9, 1.40, 1.67, 1.82, 1.90, closing in on the true price, 2.*

## One layer, round and round

An ordinary transformer is not shaped for this. Its twelve layers are all different and each runs once. So the authors used a looped one, an idea others had tried before, and worked out how to train it. A single layer reads the question and writes a first try. The question is added to that try, and both go back into the same layer.

*Drawing: Each round, the question is added to the answer so far, and both go through the same layer again.*

## Why the question goes back in

Without that addition, the layer only ever sees its own last answer. The question fades. In their tests the answers got worse once the model was run for more rounds than it was trained on. With the question added every round, it settled and stayed settled.

For the taxi-like problem they trained with 20 rounds and judged it on the last 15 of them. With too few rounds in training, it drifted apart again later.

## What they got

The looped model matched the usual 12-layer transformer and came close to the exact textbook method, least squares. It did it with far fewer parameters, the numbers a model learns.

*Drawing: Parameters: 9.48 million for the usual transformer with 12 layers, and 0.79 million for the looped one with a single layer.*

It also needed fewer different practice questions during training. On problems where most of the inputs don’t matter, it did better than the 12-layer model, and with fewer than 10 examples it beat a standard method called Lasso. A looped single layer needs about 20 rounds to match an 8-layer transformer.

## The catch

It is good at the kind of data it trained on. Make the inputs three times bigger and it does worse than the ordinary transformer. Its answers also stop improving at a small remaining error.

The authors say so themselves: it has not found an algorithm that works on any input, only one that copies it for this kind of data. And these are small fitting puzzles. Nothing here shows that looping would make a chatbot twelve times smaller.

## Words used here

- **Layer.** One round of working on the input inside a network.
- **Parameter.** A number the model learns. 9.48M is nine and a half million of them.
- **In context.** Learned from what is in the question, not from training on that rule.
- **Gradient descent.** Guess, measure the error, move against it, repeat.

## References

1. [Yang et al. (2024), arXiv v3](https://arxiv.org/abs/2311.12424v3)  
   The paper’s record and the exact version read here, dated 16 March 2024, marked as published at ICLR 2024.
2. [Introduction and Figure 1](https://arxiv.org/pdf/2311.12424v3#page=2)  
   The question, the prompt format, the gradient descent step, and why a matrix inverse is harder for a transformer to learn.
3. [Figure 2: linear regression](https://arxiv.org/pdf/2311.12424v3#page=3)  
   Error against loop rounds and against examples, for least squares, the 12-layer transformer and the looped one.
4. [Problem setting, training loss and parameter counts](https://arxiv.org/pdf/2311.12424v3#page=4)  
   The prompt, the looped output, the shortened loss in Equation 1, and the 9.48M and 0.79M counts.
5. [Adding the question back, and how many rounds (Figures 3 and 4)](https://arxiv.org/pdf/2311.12424v3#page=5)  
   What goes wrong without it, and how the 20 and 15 rounds were chosen.
6. [Fewer examples in training, and unfamiliar inputs (Figures 5 and 6)](https://arxiv.org/pdf/2311.12424v3#page=7)  
   Skewed, noisy and scaled inputs, against the 12-layer transformer.
7. [Harder problems (section 5.4)](https://arxiv.org/pdf/2311.12424v3#page=8)  
   Sparse linear functions, decision trees and small neural networks.
8. [Discussion (section 6)](https://arxiv.org/pdf/2311.12424v3#page=10)  
   The error floor, and why the authors say it is not yet a general algorithm.
9. [The authors’ code](https://github.com/Leiay/looped_transformer)  
   The repository named in the paper’s first footnote.

---

Written by [Catch the Error](https://catchtheerror.com). The words and drawings are ours; the paper is its authors’ work.

