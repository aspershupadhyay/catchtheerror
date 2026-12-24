import type { Draw } from ".";

// The two web lessons that haven't got drawings of their own yet.

export const WEB: Record<string, Draw> = {
  // finding a shop: look up its number, knock, carry the parcel home, open it
  "url-to-page": (p, t) => {
    // the address book, with its letters down the side
    p.path([[12, 40], [84, 40], [84, 138], [12, 138], [12, 40]], "ink", 1.9);
    p.line([21, 40], [21, 138], "ink", 1.5);
    for (let i = 0; i < 4; i++) p.path([[84, 46 + i * 22], [92, 49 + i * 22], [92, 61 + i * 22], [84, 64 + i * 22]], "ink", 1.5);
    p.say("shop", [53, 78], 20);
    p.say("12", [53, 112], 27, "blue");
    p.arrow([100, 92], [122, 92], "ink", 2.6);
    p.box(132, 22, 60, 116, "blue", undefined, 7);
    p.say("12", [162, 58], 27);
    p.oval(181, 86, 3.6, "ink");
    p.arrow([200, 92], [222, 92], "ink", 2.6);
    t.person(248, 138, 96, "ink", [272, 98]);
    p.box(258, 74, 40, 34, "orange");
    p.line([278, 74], [278, 108], "ink", 1.6);
    p.arrow([304, 92], [320, 92], "ink", 2.6);
    p.path([[328, 34], [390, 34], [390, 138], [328, 138], [328, 34]], "ink", 1.9);
    t.photo(335, 42, 48, 38);
    for (let i = 0; i < 4; i++) p.line([336, 92 + i * 11], [i === 3 ? 364 : 382, 92 + i * 11], "soft", 1.8);
    ["look it up", "knock", "carry home", "open it"].forEach((w, i) => p.say(w, [[52, 158, 252, 358][i], 172], 18));
  },
  // a counter: somebody asks, and somebody hands it over
  "http-basics": (p, t) => {
    t.bubble(12, 14, 174, 40);
    p.say("one coffee, please", [99, 40], 18);
    t.bubble(222, 14, 166, 66, "right", "blue");
    p.say("here you are:", [305, 40], 18);
    p.say("200 OK", [305, 68], 25);
    t.person(64, 206, 124, "ink", [98, 142]);
    p.oval(330, 118, 18);
    p.curve([[300, 164], [304, 146], [330, 137], [356, 146], [360, 164]], "ink", 1.9);
    p.box(150, 164, 236, 42);
    t.cup(200, 163, 34, "orange");
    p.line([304, 149], [224, 152], "ink", 2);
  },
};
