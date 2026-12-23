import { corners, type Pt } from "@/lib/draw";
import type { Pad, Pen } from "@/lib/pad";
import type { Drawings } from "./index";

// The pictures in the lesson on tokens. One message goes through all of them, and one stack: what you type, the pieces it's cut
// into, the numbers. It's drawn whole at the top, and then again a layer at a time. A number is
// always violet, and red is always something gone wrong. Every number is from o200k_base, the
// tokenizer OpenAI made in 2024.

const TEXT = "Where is my order?";
/** [first letter, how many, its number] for each piece of TEXT; a space belongs to the word after it */
const CUT: [number, number, string][] = [[0, 5, "11977"], [5, 3, "382"], [8, 3, "922"], [11, 6, "2569"], [17, 1, "30"]];

/** a note with a thin line to the thing it names */
const note = (p: Pad, text: string, at: Pt, to: Pt, pen: Pen = "ink", size = 17, anchor: "start" | "end" | "middle" = "start") => {
  p.line([at[0] + (anchor === "start" ? -8 : anchor === "end" ? 8 : 0), at[1] - (anchor === "middle" ? -8 : 6)], to, "soft", 1.3);
  p.say(text, at, size, pen, anchor);
};
/** a row of letters, each in its own square */
const letters = (p: Pad, text: string, x: number, y: number, w: number, h: number, pen: Pen = "ink", size = 17) =>
  [...text].forEach((c, i) => {
    p.box(x + i * w, y, w, h, undefined, pen === "ink" ? "soft" : pen);
    if (c !== " ") p.say(c, [x + (i + 0.5) * w, y + h / 2 + size * 0.34], size, pen);
  });

/** the stack. `lit` is the layer the text is about; the others go quiet. The first time, the AI is under it */
const stack = (lit?: 0 | 1 | 2) => (p: Pad, narrow: boolean) => {
  const w = narrow ? 18 : 23;
  const x = narrow ? 18 : 24;
  const row = narrow ? [30, 114, 206] : [16, 92, 174];
  const end = x + TEXT.length * w;
  const on = (k: number): Pen => (lit === undefined || lit === k ? "ink" : "soft");
  letters(p, TEXT, x, row[0], w, 32, on(0), narrow ? 16 : 18);
  CUT.forEach(([from, n, id], i) => {
    const [a, b] = [x + from * w, x + (from + n) * w];
    const mid = (a + b) / 2;
    // down from the letters to the piece, and from the piece to its number
    p.line([a + 1, row[0] + 36], [a + 3, row[1] - 4], "soft", 1.2);
    if (i === CUT.length - 1) p.line([b - 1, row[0] + 36], [b - 3, row[1] - 4], "soft", 1.2);
    p.box(a + 3, row[1], b - a - 6, 36, lit === undefined || lit === 1 ? (i % 2 ? "orange" : "blue") : undefined, on(1), 6.5);
    const word = TEXT.slice(from, from + n);
    p.say(word.trim(), [mid + (word.startsWith(" ") ? w * 0.45 : 0), row[1] + 24], narrow ? 16 : 18, on(1));
    p.arrow([mid, row[1] + 41], [mid, row[2] - 5], lit === undefined || lit === 2 ? "ink" : "soft", 1.6, 7);
    p.say(id, [mid, row[2] + 17], narrow ? 16 : 19, lit === undefined || lit === 2 ? "violet" : "soft");
  });
  const names = ["what you type", "the pieces", "what the AI gets"];
  const counts = ["18 characters", "5 tokens", "5 numbers"];
  names.forEach((s, k) => {
    if (narrow) return void p.say(`${s}: ${counts[k]}`, [x, row[k] - 9 + (k === 2 ? 52 : 0)], 16, on(k), "start");
    note(p, s, [end + 44, row[k] + (k === 2 ? 11 : 14)], [end + 6, row[k] + (k === 2 ? 9 : 17)], on(k), 18);
    p.say(counts[k], [end + 44, row[k] + (k === 2 ? 31 : 34)], 15, "soft", "start");
  });
  if (lit !== undefined) return;
  // into the AI, and an answer out of it, which is numbers as well until the last moment
  const top = row[2] + (narrow ? 88 : 60);
  CUT.forEach(([from, n]) => p.arrow([x + (from + n / 2) * w, top - (narrow ? 26 : 34)], [x + (from + n / 2) * w, top - 5], "ink", 1.6, 7));
  p.box(x + 3, top, end - x - 6, 62, undefined, "ink");
  p.fill(corners(x + 7, top + 4, end - x - 14, 54), "soft", 9, 1);
  p.say("the AI", [(x + end) / 2, top + 40], 26);
  const [bx, by] = narrow ? [x + 56, top + 104] : [end + 58, top + 6];
  if (narrow) p.arrow([(x + end) / 2, top + 68], [(x + end) / 2, by - 6], "ink", 1.8, 8);
  else p.arrow([end + 4, top + 31], [bx - 8, top + 31], "ink", 1.8, 8);
  p.box(bx, by, narrow ? 212 : 194, 50, "green", "ink", 8);
  p.say("It’s on its way.", [bx + (narrow ? 106 : 97), by + 32], 21);
};

export const TOKENS: Drawings = {
  stack: { alt: "Where is my order? has 18 characters. They’re cut into 5 pieces: Where, is, my, order and a question mark. Each piece becomes a number: 11977, 382, 922, 2569 and 30. The numbers go into the AI, and an answer comes out: It’s on its way.", draw: stack() },
  "stack-pieces": { alt: "The same drawing with the middle layer picked out: the five pieces.", draw: stack(1) },
  "stack-numbers": { alt: "The same drawing with the bottom layer picked out: the five numbers.", draw: stack(2) },

  // every letter has a number of its own, and the first one under a glass
  letters: {
    alt: "Every character of the message with its own number under it. W is 87, h is 104, a space is 32. A computer keeps the 87 as eight ones and zeros: 01010111.",
    draw: (p, narrow) => {
      const w = narrow ? 36 : 27;
      const [x, y] = narrow ? [18, 18] : [222, 60];
      const per = narrow ? 9 : 18;
      [...TEXT].forEach((c, i) => {
        const [cx, cy] = [x + (i % per) * w, y + Math.floor(i / per) * 76];
        p.box(cx, cy, w, 32, i ? undefined : "blue", i ? "soft" : "ink");
        if (c !== " ") p.say(c, [cx + w / 2, cy + 23], 19);
        p.say(String(c.codePointAt(0)), [cx + w / 2, cy + 53], narrow ? 15 : 14, "violet");
      });
      const [gx, gy, r] = narrow ? [92, 246, 74] : [100, 92, 78];
      const rays: [Pt, Pt][] = narrow ? [[[18, 52], [gx - 73, gy - 14]], [[54, 52], [gx + 60, gy - 44]]] : [[[222, 60], [gx + 34, gy - 71]], [[222, 92], [gx + 52, gy + 58]]];
      for (const [from, to] of rays) p.line(from, to, "soft", 1.4);
      p.oval(gx, gy, r, undefined, "ink");
      p.say("W", [gx, gy - 20], 44);
      p.say("87", [gx, gy + 18], 26, "violet");
      p.say("01010111", [gx, gy + 45], 17, "ink");
      if (narrow) {
        note(p, "its number", [gx + 100, gy + 14], [gx + 24, gy + 10]);
        note(p, "what’s in the", [gx + 100, gy + 44], [gx + 46, gy + 40]);
        p.say("computer’s memory", [gx + 100, gy + 64], 17, "ink", "start");
      } else {
        note(p, "its number", [gx + 124, gy + 60], [gx + 22, gy + 12]);
        note(p, "what’s in the computer’s memory", [gx + 124, gy + 88], [gx + 44, gy + 42]);
      }
    },
  },

  // a wall of drawers with a word on each, and a word that hasn't got one
  drawers: {
    alt: "A wall of drawers with one word on each: order, orders, ordered, reorder, parcel, parcels and so on. The mistyped word parcell has no drawer.",
    draw: (p, narrow) => {
      const words = ["Where", "is", "my", "order", "orders", "ordered", "reorder", "parcel", "parcels", "late", "later", "refund", "refunds", "return", "returns", "…"];
      const [cols, w, h] = narrow ? [3, 104, 40] : [4, 112, 44];
      const [x, y] = narrow ? [24, 14] : [20, 14];
      const list = narrow ? words.slice(0, 12) : words;
      list.forEach((s, i) => {
        const [a, b] = [x + (i % cols) * w, y + Math.floor(i / cols) * h];
        const used = ["Where", "is", "my"].includes(s);
        p.box(a, b, w, h, used ? "blue" : undefined, "ink", 7);
        p.say(s, [a + w / 2, b + 22], 17);
        p.line([a + w / 2 - 9, b + 32], [a + w / 2 + 9, b + 32], "ink", 2.6);
      });
      const bottom = y + Math.ceil(list.length / cols) * h;
      p.say("and so on, for every word in every language", [x + (cols * w) / 2, bottom + (narrow ? 104 : 24)], narrow ? 15 : 16, "soft");
      const [tx, ty] = narrow ? [118, bottom + 34] : [574, 76];
      p.box(tx, ty, 104, 40, "red", "red", 7);
      p.say("parcell", [tx + 52, ty + 26], 20, "ink");
      if (narrow) {
        p.swing([tx - 6, ty + 22], [tx - 60, bottom + 8], -12, "red", 2.2, 10);
        p.say("no drawer", [tx + 120, ty + 26], 18, "red", "start");
      } else {
        p.swing([tx - 6, ty + 22], [x + cols * w + 12, ty + 6], 14, "red", 2.2, 10);
        p.say("no drawer for this one", [tx + 52, ty + 66], 17, "red");
      }
    },
  },

  // the same mistyped message cut three ways, all on the same letters
  "three-ways": {
    alt: "Where is my parcell? cut into letters, words and tokens. Letters: 20 pieces. Words: the mistyped word is lost. Tokens: 6 pieces, with parcell as par and cell.",
    draw: (p, narrow) => {
      const text = "Where is my parcell?";
      const w = narrow ? 16.2 : 24;
      const x = narrow ? 18 : 92;
      const rows = narrow ? [30, 112, 194] : [12, 78, 144];
      const name = (k: number, s: string, count: string, pen: Pen = "ink") => {
        if (narrow) p.say(`${s}: ${count}`, [x, rows[k] - 9], 16, pen, "start");
        else {
          p.say(s, [x - 16, rows[k] + 24], 18, "ink", "end");
          p.say(count, [x + text.length * w + 16, rows[k] + 24], 18, pen, "start");
        }
      };
      letters(p, text, x, rows[0], w, 36, "ink", narrow ? 15 : 18);
      name(0, "letters", "20 pieces");
      const row = (k: number, cut: [number, number, string, Pen?][]) =>
        cut.forEach(([from, n, s, fill]) => {
          const [a, b] = [x + from * w + 2, x + (from + n) * w - 2];
          p.box(a, rows[k], b - a, 36, fill, s ? "ink" : "red", 7);
          p.say(s || "?", [(a + b) / 2, rows[k] + 25], narrow ? 16 : 19, s ? "ink" : "red");
        });
      row(1, [[0, 5, "Where"], [6, 2, "is"], [9, 2, "my"], [12, 7, "", "red"], [19, 1, "?"]]);
      name(1, "words", "one lost", "red");
      row(2, [[0, 5, "Where", "blue"], [5, 3, "is", "orange"], [8, 3, "my", "blue"], [11, 4, "par", "orange"], [15, 4, "cell", "blue"], [19, 1, "?", "orange"]]);
      name(2, "tokens", "6 pieces");
    },
  },

  // where a few pieces ended up in the list
  list: {
    alt: "The tokenizer’s list, from its first pieces to its last. or is number 267, is 382, my 922, order 2,569, parcel 37,708 and strawberry 101,830, out of about 200,000.",
    draw: (p, narrow) => {
      const [a, b] = narrow ? [22, 340] : [34, 680];
      const at = (v: number) => a + ((Math.log10(v) - 2) / (Math.log10(200019) - 2)) * (b - a);
      const y = narrow ? 176 : 142;
      p.line([a, y], [b, y], "ink", 2);
      for (const v of [100, 1000, 10000, 100000]) {
        p.line([at(v), y - 5], [at(v), y + 5], "ink", 1.6);
        p.say(v.toLocaleString("en"), [at(v), y + 25], 15, "soft");
      }
      const pins: [string, number, number][] = narrow
        ? [["or", 267, 0], ["my", 922, 1], ["order", 2569, 0], ["strawberry", 101830, 0]]
        : [["or", 267, 0], ["is", 382, 1], ["my", 922, 0], ["order", 2569, 1], ["parcel", 37708, 0], ["strawberry", 101830, 1]];
      pins.forEach(([s, id, up]) => {
        const w = Math.max(36, s.length * 10 + 16);
        const cx = Math.max(a + w / 2 - 16, Math.min(b - w / 2 + 14, at(id)));
        const top = up ? (narrow ? 14 : 6) : narrow ? 86 : 68;
        p.line([at(id), top + 54], [at(id), y - 3], "soft", 1.3);
        p.box(cx - w / 2, top, w, 30, up ? "orange" : "blue", "ink", 6.5);
        p.say(s, [cx, top + 21], 18);
        p.say(id.toLocaleString("en"), [cx, top + 47], 16, "violet");
      });
      p.say("glued early", [a, y + 48], 17, "ink", "start");
      p.say("glued late", [b, y + 48], 17, "ink", "end");
      p.arrow([a + 96, y + 43], [b - 90, y + 43], "ink", 1.6);
    },
  },

  // a space is part of the piece after it, so one word can be two pieces
  space: {
    alt: "A close-up of the piece “ is”: the space in front is part of it. The word order with no space in front is number 2143; with a space it’s number 2569.",
    draw: (p, narrow) => {
      const [gx, gy, r] = narrow ? [180, 88, 78] : [130, 88, 78];
      p.oval(gx, gy, r, undefined, "ink");
      p.fill(corners(gx - 50, gy - 30, 34, 60), "blue", 6);
      p.box(gx - 50, gy - 30, 100, 60);
      p.say("is", [gx + 16, gy + 14], 40);
      note(p, narrow ? "the space" : "the space is part of it", narrow ? [18, 186] : [gx - 100, 198], [gx - 34, gy + 26], "blue", 18);
      const [x, y] = narrow ? [30, 226] : [348, 26];
      ([["order", "2143", "starts a line"], [" order", "2569", "mid-sentence"]] as const).forEach(([s, id, where], i) => {
        const top = y + i * (narrow ? 82 : 78);
        const gap = s.startsWith(" ") ? 22 : 0;
        if (gap) p.fill(corners(x + 2, top + 2, gap, 32), "blue", 5);
        p.box(x, top, 74 + gap, 36);
        p.say("order", [x + gap + 37, top + 25], 21);
        p.arrow([x + 108, top + 18], [x + 156, top + 18], "ink", 1.8);
        p.say(id, [x + 168, top + 25], 22, "violet", "start");
        p.say(where, narrow ? [x, top + 57] : [x + 232, top + 24], 16, "soft", "start");
      });
    },
  },

  // the same eight digits, grouped by a person and by the tokenizer
  digits: {
    alt: "The number 48213907. A person counts from the right and groups it as 48, 213, 907. The tokenizer counts from the left and gets 482, 139 and 07.",
    draw: (p, narrow) => {
      const w = narrow ? 34 : 44;
      const x = narrow ? 24 : 40;
      const rows = narrow ? [34, 124] : [18, 100];
      const group = (k: number, cuts: number[], fill: boolean, says: string, pen: Pen) => {
        let from = 0;
        cuts.forEach((n, i) => {
          p.box(x + from * w + 3, rows[k], n * w - 6, 46, fill ? (i % 2 ? "orange" : "blue") : undefined, "ink", 7);
          for (let j = 0; j < n; j++) p.say("48213907"[from + j], [x + (from + j + 0.5) * w, rows[k] + 32], 26);
          from += n;
        });
        if (narrow) p.say(says, [x, rows[k] - 9], 17, pen, "start");
        else note(p, says, [x + 8 * w + 44, rows[k] + 30], [x + 8 * w + 4, rows[k] + 24], pen, 18);
      };
      group(0, [2, 3, 3], false, narrow ? "you group from the right" : "you, from the right", "ink");
      group(1, [3, 3, 2], true, narrow ? "the tokenizer cuts from the left" : "the tokenizer, from the left", "ink");
    },
  },

  // the number is only a place in a table; what's in that row is what the model works with
  lookup: {
    alt: "The number 2,569 points to one row of a big table. That row is pulled out: it holds a long list of numbers that describe how the piece is used.",
    draw: (p, narrow) => {
      const [x, y, w, h] = narrow ? [88, 16, 120, 26] : [230, 14, 150, 28];
      const ids = ["2,566", "2,567", "2,568", "2,569", "2,570", "2,571"];
      ids.forEach((s, i) => {
        const me = i === 3;
        p.say(s, [x - 10, y + i * h + 19], 16, me ? "violet" : "soft", "end");
        p.box(x, y + i * h, w, h, me ? "blue" : undefined, me ? "ink" : "soft", 6);
        if (!me) for (let k = 0; k < 5; k++) p.line([x + 14 + (k * (w - 28)) / 4, y + i * h + 8], [x + 14 + (k * (w - 28)) / 4, y + i * h + 20], "soft", 1.2);
      });
      const my = y + 3.5 * h;
      if (!narrow) {
        p.box(20, my - 18, 92, 36, "orange", "ink", 7);
        p.say("order", [72, my + 7], 20);
        p.arrow([120, my], [164, my], "ink", 1.8);
      }
      // the row, pulled out: bars up and down from a line, because the numbers can be under nought
      const tall = [18, -9, 26, 6, -20, 14, -5, 30, -14, 10, 22, -24, 8, -11, 19];
      const [bx, by, step] = narrow ? [40, 254, 19] : [430, 98, 17];
      const n = tall.length;
      if (narrow) p.arrow([x + w / 2, y + 6 * h + 6], [x + w / 2, by - 44], "blue", 2.4, 10);
      else p.arrow([x + w + 8, my], [bx - 10, my], "blue", 2.4, 10);
      p.line([bx, by], [bx + (n - 1) * step + 6, by], "ink", 1.5);
      tall.forEach((v, k) => p.line([bx + 4 + k * step, by], [bx + 4 + k * step, by - v], "blue", 5));
      p.say(narrow ? "a long list of numbers: how it’s used" : "a long list of numbers", narrow ? [180, by + 52] : [bx + 125, by + 54], narrow ? 17 : 18);
      if (!narrow) p.say("about how it’s used", [bx + 125, by + 75], 18);
    },
  },

  // ten letters for you, one number for the AI
  strawberry: {
    alt: "You see ten letters, s t r a w b e r r y, and three of them are r. The AI gets one number, 101830, with no letters in it.",
    draw: (p, narrow) => {
      const word = "strawberry";
      const w = narrow ? 32 : 40;
      const x = narrow ? 20 : 30;
      const rows = narrow ? [34, 124] : [16, 98];
      [...word].forEach((c, i) => {
        p.box(x + i * w, rows[0], w, 44, c === "r" ? "orange" : undefined, c === "r" ? "ink" : "soft", 6);
        p.say(c, [x + (i + 0.5) * w, rows[0] + 31], 25);
      });
      p.box(x, rows[1], 10 * w, 44, undefined, "ink");
      p.say("101830", [x + 5 * w, rows[1] + 31], 25, "violet");
      if (narrow) {
        p.say("what you see: three r’s", [x, rows[0] - 9], 17, "ink", "start");
        p.say("what the AI gets: one number", [x, rows[1] - 9], 17, "ink", "start");
      } else {
        note(p, "what you see: three r’s", [x + 10 * w + 40, rows[0] + 28], [x + 10 * w + 5, rows[0] + 22], "ink", 18);
        note(p, "what the AI gets", [x + 10 * w + 40, rows[1] + 28], [x + 10 * w + 5, rows[1] + 22], "ink", 18);
      }
    },
  },

  // a small part of the text and a big part of the bill
  bill: {
    alt: "The text is 800 tokens in and 100 out, so the answer is 11% of it. The bill is 0.24 cents in and 0.15 cents out, so the answer is 38% of it.",
    draw: (p, narrow) => {
      const [x, w] = narrow ? [20, 320] : [108, 480];
      const rows = narrow ? [34, 124] : [16, 96];
      ([["the text", 100 / 900, "800 tokens in", "100 out"], ["the bill", 0.15 / 0.39, "0.24 cents", "0.15 cents"]] as const).forEach(([name, share, a, b], k) => {
        const cut = x + w * (1 - share);
        p.box(x, rows[k], cut - x, 46, undefined, "ink");
        p.box(cut, rows[k], x + w - cut, 46, "orange", "ink", 6);
        p.say(a, [(x + cut) / 2, rows[k] + 30], 19);
        if (k) p.say(b, [(cut + x + w) / 2, rows[k] + 30], narrow ? 18 : 19);
        else if (narrow) p.say(b, [x + w, rows[k] - 9], 17, "orange", "end");
        else note(p, b, [x + w + 34, rows[k] + 28], [x + w - 16, rows[k] + 24], "orange", 19);
        if (narrow) p.say(name, [x, rows[k] - 9], 17, "ink", "start");
        else p.say(name, [x - 14, rows[k] + 29], 19, "ink", "end");
      });
      p.line([x + w * (8 / 9), rows[0] + 50], [x + w * (1 - 0.15 / 0.39), rows[1] - 4], "orange", 1.3);
      p.line([x + w - 2, rows[0] + 50], [x + w - 2, rows[1] - 4], "orange", 1.3);
    },
  },

  // one question in four languages, cut by three lists
  languages: {
    alt: "Tokens needed for Where is my order? with the lists from 2019, 2023 and 2024. Burmese: 75, 52, 14. Hindi: 29, 18, 8. Chinese: 18, 7, 4. English: 5, 5, 5.",
    draw: (p, narrow) => {
      const xs = narrow ? [66, 160, 254] : [130, 340, 550];
      const base = narrow ? 262 : 236;
      const at = (v: number) => base - v * (narrow ? 3 : 2.8);
      /** the last number: how far over the ground its name goes, so four of them fit */
      const lines: [string, number[], Pen, number][] = [
        ["Burmese", [75, 52, 14], "orange", 72],
        ["Hindi", [29, 18, 8], "blue", 49],
        ["Chinese", [18, 7, 4], "green", 3],
        ["English", [5, 5, 5], "ink", 26],
      ];
      p.line([xs[0] - 14, base], [xs[2] + 14, base], "soft", 1.5);
      ["2019", "2023", "2024"].forEach((s, i) => p.say(s, [xs[i], base + 26], 17, "soft"));
      lines.forEach(([name, v, pen, over]) => {
        p.path(v.map((n, i) => [xs[i], at(n)] as Pt), pen, 2.6);
        v.forEach((n, i) => p.oval(xs[i], at(n), 5, pen, pen, 5, 2));
        p.say(String(v[0]), [xs[0] - 14, at(v[0]) + 6 + (name === "English" ? 2 : 0)], 18, pen, "end");
        p.say(`${v[2]} ${name}`, [xs[2] + 18, base - over + 5], narrow ? 16 : 18, pen, "start");
      });
      p.say(narrow ? "tokens for “Where is my order?”" : "tokens for “Where is my order?” in each language", [narrow ? 20 : 40, narrow ? 18 : 14], narrow ? 17 : 18, "ink", "start");
    },
  },
};
