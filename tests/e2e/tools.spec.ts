import { expect, test, type Locator } from "@playwright/test";
import copy from "../../content/words.json" with { type: "json" };
import { bodies, courses } from "../../content/snapshot.json" with { type: "json" };

// The tools in a lesson (components/mdx/kit/tools), each on the first lesson that uses it: something you do to it changes
// what it says. What they work out is tested in tests/unit/maths.test.ts; this is that a reader can get at it.

const kit = copy.kit;
const homes = new Map(Object.values(courses).flatMap((c) => c.modules.flatMap((m) => m.lessons.filter((l) => typeof l === "string").map((l) => [l as unknown as string, `/learn/${c.slug}/${l}`] as const))));
const where = (tag: string) => Object.entries(bodies).find(([slug, body]) => homes.has(slug) && new RegExp(`<${tag}\\b`).test(body))?.[0];

/** moves a slider from the keyboard, the way somebody without a mouse would */
const nudge = async (slider: Locator, times = 6) => {
  await slider.focus();
  const value = Number(await slider.inputValue());
  const most = Number(await slider.getAttribute("max"));
  for (let i = 0; i < times; i++) await slider.press(value >= most ? "ArrowLeft" : "ArrowRight");
};

type Use = { tag: string; box: string; says: string; act: (tool: Locator) => Promise<unknown> };
const TOOLS: Use[] = [
  { tag: "Combine", box: ".combine", says: ".tool-says", act: (t) => t.locator(".cells button").last().click() },
  { tag: "Reshape", box: ".reshape", says: ".tool-says", act: (t) => t.locator(".choose button").nth(1).click() },
  { tag: "Slope", box: ".slope", says: ".tool-says", act: (t) => nudge(t.getByRole("slider").first()) },
  { tag: "Descend", box: ".descend", says: ".tool-says", act: (t) => t.getByRole("button", { name: kit.descend.go }).click() },
  { tag: "Arrows", box: ".arrows", says: ".arrows-said", act: (t) => t.locator(".end").first().press("ArrowLeft") },
  { tag: "Neuron", box: ".neuron", says: ".tool-says", act: (t) => nudge(t.getByRole("slider").first(), 9) },
  { tag: "Convolve", box: ".convolve", says: ".tool-says", act: (t) => nudge(t.getByRole("slider"), 3) },
  { tag: "Attend", box: ".attend", says: ".tool-says", act: (t) => t.locator('.attend-words [aria-pressed="false"]').last().click() },
  { tag: "Sampler", box: ".sampler", says: ".runs-said p", act: (t) => t.getByRole("button", { name: kit.sampler.many }).click() },
  { tag: "Wager", box: ".wager", says: ".tool-says", act: (t) => t.getByRole("button", { name: kit.wager.match }).click() },
  { tag: "Space", box: ".space", says: ".tool-says", act: (t) => t.locator(".space-in button").first().click() },
  { tag: "Blocks", box: ".blocks", says: ".part-note", act: (t) => t.locator('.part[aria-pressed="false"]').last().click() },
  { tag: "Learner", box: ".learner", says: ".tool-says", act: (t) => t.getByRole("button", { name: kit.learner.many }).click() },
  { tag: "Knob", box: ".knob", says: ".dial output", act: (t) => nudge(t.getByRole("slider"), 1) },
  { tag: "Bits", box: ".bits", says: "ul", act: (t) => t.getByRole("textbox").fill("70000") },
];

for (const { tag, box, says, act } of TOOLS) {
  const slug = where(tag);
  if (!slug) continue;
  test(`${tag}: using it changes what it says`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    // still, so nothing it does by itself can pass for an answer to what we did
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(homes.get(slug)!);
    const tool = page.locator(box).first();
    await tool.scrollIntoViewIfNeeded();
    const line = tool.locator(says).first();
    const before = await line.innerText();
    await act(tool);
    await expect(line).not.toHaveText(before, { useInnerText: true });
    expect(errors).toEqual([]);
  });
}

test("a tool that plays starts when it's reached, and can be played again", async ({ page }) => {
  const slug = where("Combine");
  test.skip(!slug, "no lesson has one yet");
  await page.goto(homes.get(slug!)!);
  const tool = page.locator(".combine").first();
  await expect(tool.locator("[data-wait]")).toHaveCount(0); // whole before anybody gets there
  await tool.scrollIntoViewIfNeeded();
  await expect(tool.locator("[data-lit]").first()).toBeVisible();
  await expect(tool.locator("[data-wait]")).toHaveCount(0, { timeout: 12_000 });
  await tool.getByRole("button", { name: kit.again }).click();
  await expect(tool.locator("[data-wait]").first()).toBeAttached();
});
