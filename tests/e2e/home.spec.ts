import { expect, test, type Page } from "@playwright/test";
import home from "../../content/home.json" with { type: "json" };
import plan from "../../content/courses/ai.json" with { type: "json" };

// The home page: three things to get wrong, and the course they come from. Expected words and numbers come from the
// same content files the page is built from.

const N = home.trip.length;
const REAL = `${Math.round(home.draw.p ** N * 100)}%`;
const stage = (page: Page) => page.locator(".hm-stage");

/** draws from the left edge to `to` (0 to 1 across), ending at `v` (0 to 1 up) */
async function draw(page: Page, to: number, v: number) {
  const box = (await stage(page).locator("canvas").boundingBox())!;
  const y = (k: number) => box.y + 24 + (1 - k) * (box.height - 24);
  await page.mouse.move(box.x + 3, y(1));
  await page.mouse.down();
  for (let i = 1; i <= 20; i++) await page.mouse.move(box.x + (box.width - 1) * to * (i / 20), y(1 + (v - 1) * (i / 20)));
  await page.mouse.up();
}

test("draw: your line is marked in red, then a trip runs until it breaks or gets there", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(home.draw.title);
  await draw(page, 1, 0.8);
  const truth = stage(page).locator(".hm-truth");
  await expect(truth).toBeVisible();
  await expect(truth.locator("s")).toHaveText(/^(79|80|81)%$/);
  await expect(truth.locator("ins")).toHaveText(REAL);

  // the trip: a tick for each step that worked, and one cross where it stopped
  const said = stage(page).getByRole("status").last();
  await expect(said).toHaveText(/\S/, { timeout: 8000 });
  const ticks = await stage(page).locator(".hm-steps svg:not(.hm-cross)").count();
  const broke = await stage(page).locator(".hm-cross").count();
  if (broke) {
    await expect(said).toHaveText(`${home.trip[ticks][1]} ${home.draw.over}`);
  } else expect(ticks).toBe(N);

  await page.getByRole("button", { name: home.draw.crowd }).click();
  await expect(said).toHaveText(/^Out of 100 trips, \d+ made it\.$/);
});

test("draw: letting go half way keeps your line, and the answer is one tap away without drawing", async ({ page }) => {
  await page.goto("/");
  await draw(page, 0.5, 0.9);
  await expect(page.getByText(home.draw.keep.replace("{n}", String(N)))).toBeVisible();
  await page.getByRole("button", { name: home.draw.skip }).click();
  const truth = stage(page).locator(".hm-truth");
  await expect(truth).toBeVisible();
  await expect(truth).toContainText(REAL);
  await expect(truth.locator("s")).toHaveCount(0); // nothing of yours to cross out
});

test("the chart keeps its place and size when the answer appears", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  // the longest thing a trip can say, so the space under the chart is tested full
  await page.addInitScript(() => (Math.random = () => 0));
  await page.goto("/");
  const box = () => stage(page).locator("canvas").boundingBox();
  const widths = isMobile ? [320, 360, 390, 412, 430, 600] : [768, 1024, 1440, 1920];
  for (const width of widths) {
    await page.setViewportSize({ width, height: isMobile ? 780 : 900 });
    await page.reload();
    const before = (await box())!;
    await page.getByRole("button", { name: home.draw.skip }).click();
    await expect(stage(page).locator(".hm-truth")).toBeVisible();
    await expect(stage(page).getByRole("status").last()).toContainText("20");
    const after = (await box())!;
    expect(Math.abs(after.y - before.y), `${width}px: moved`).toBeLessThanOrEqual(1);
    expect(Math.abs(after.height - before.height), `${width}px: resized`).toBeLessThanOrEqual(1);
  }
});

test("cut: your cut is compared with the real one", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Cut after mis", exact: true }).click();
  await page.getByRole("button", { name: home.cut.go }).click();
  await expect(page.getByText(home.cut.truth)).toBeVisible();
  await expect(page.getByText(/mis, take/)).toBeVisible();
  for (const [, id] of home.cut.pieces) await expect(page.locator(".hm-word").getByText(String(id))).toBeVisible();
});

test("name: a calm field, loaded only when used, that cuts any name the way GPT-4o does", async ({ page }) => {
  const lists: string[] = [];
  page.on("request", (r) => r.url().includes("/data/") && lists.push(r.url()));
  await page.goto("/", { waitUntil: "networkidle" });
  expect(lists).toEqual([]);

  const box = page.getByLabel(home.name.label);
  const look = () =>
    box.evaluate((el) => {
      const s = getComputedStyle(el);
      return { outline: s.outlineStyle, shadow: s.boxShadow, width: s.borderTopWidth, edge: s.borderTopColor };
    });
  const rest = await look();
  await box.focus();
  await page.waitForTimeout(250);
  const focused = await look();
  expect(focused.outline).toBe("none"); // no ring around it
  expect(focused.shadow).toBe("none");
  expect(focused.width).toBe(rest.width); // the edge darkens and nothing moves
  expect(focused.edge).not.toBe(rest.edge);

  const pieces = page.locator(".hm-pieces > span");
  await box.fill("Søren");
  await expect(pieces).toHaveText(["S50", "ø925", "ren1687"]);
  await box.fill("mistake");
  await expect(pieces).toHaveText(home.cut.pieces.map(([t, id]) => `${t}${id}`));
  await box.fill("さくら");
  await expect(pieces.first()).toBeVisible();
  expect(new Set(lists).size).toBe(1);
});

test("name: clearing the box before the word list arrives doesn't leave it loading", async ({ page }) => {
  let arrive = () => {};
  const held = new Promise<void>((r) => (arrive = r));
  await page.route("**/data/**", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/");
  const box = page.getByLabel(home.name.label);
  await box.focus();
  // typed and gone again within a moment
  await box.evaluate((el: HTMLInputElement) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    for (const v of ["A", ""]) {
      set.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  await page.waitForTimeout(300);
  arrive();
  await page.waitForTimeout(300);
  await expect(page.getByText(home.name.loading)).toHaveCount(0);
  await expect(page.getByText(home.name.sampleSay)).toBeVisible();
});

test("hire: both were the same, and testing again keeps score", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: new RegExp(`^${home.hire.names[1]}`) }).click();
  await expect(page.getByText(home.hire.truth)).toBeVisible();
  await expect(page.getByText("You got 1 of 1 wrong", { exact: false })).toBeVisible();
  const tally = page.getByText(/^Left has won/).filter({ visible: true });
  await expect(tally).toHaveText("Left has won 1, right has won 0.");
  await page.getByRole("button", { name: home.hire.again }).filter({ visible: true }).click();
  await expect(tally).toBeVisible();
});

test("the pile: every part and lesson of the plan, and only written lessons are links", async ({ page, isMobile }) => {
  await page.goto("/");
  const pile = page.locator(".hm-pile");
  await expect(pile.locator(".hm-book")).toHaveCount(plan.modules.length);
  const planned = plan.modules.reduce((n, m) => n + m.lessons.length, 0);
  await expect(pile.locator(".hm-dots i")).toHaveCount(planned);
  const written = await pile.locator(".hm-dots i[data-on]").count();
  expect(await pile.locator(".hm-part a").count()).toBe(written);
  await expect(page.getByText(new RegExp(`\\b${written}\\b.*\\b${planned - written}\\b`))).toBeVisible();

  const book = pile.getByRole("button", { name: /^The maths you need/ });
  await book.click();
  await expect(book).toHaveAttribute("aria-expanded", "true");
  await expect(pile.locator(".hm-part:visible")).toHaveCount(1);
  await expect(pile.getByText("Derivatives", { exact: true })).toBeVisible();
  if (isMobile) {
    await book.click(); // a second tap puts it back
    await expect(pile.locator(".hm-part:visible")).toHaveCount(0);
  }
});
