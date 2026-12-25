import { expect, test, type Page } from "./site";
import copy from "../../content/words.json" with { type: "json" };

// The Run buttons: Python in the reader's own browser (components/mdx/kit/runner.ts, public/python/).
const t = copy.kit.run;
const box = (page: Page, n = 0) => page.locator("figure.code[data-run]").nth(n);
const run = (page: Page, n = 0) => box(page, n).getByRole("button", { name: t.run, exact: true });
const out = (page: Page, n = 0) => box(page, n).locator(".code-live samp");
const note = (page: Page, n = 0) => box(page, n).getByRole("status");
test.setTimeout(90_000); // the first press starts Python, and four tests may do that at once

test("a program runs, and runs again after it's been changed", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (r) => new URL(r.url()).pathname.startsWith("/python/") && asked.push(r.url()));
  await page.goto("/learn/python/loops");
  // nobody pays for Python before they want it
  expect(asked).toEqual([]);
  const shown = await page.locator("figure.code + .code-out samp").first().innerText();
  await run(page).click();
  await expect(note(page)).toHaveText(t.change, { timeout: 60_000 });
  expect((await out(page).innerText()).trim()).toBe(shown.trim());

  const code = box(page).getByRole("textbox");
  await code.fill('for name in ["Noor", "Kai"]:\n    print("Hello,", name)');
  await run(page).click();
  await expect(out(page)).toHaveText(/Hello, Noor\s+Hello, Kai/);
  await box(page).getByRole("button", { name: t.reset }).click();
  await expect(code).toHaveValue(/^names = /);
  await expect(box(page).getByRole("button", { name: t.reset })).toBeHidden();
  // it's all from this site
  expect(asked.every((u) => new URL(u).origin === new URL(page.url()).origin)).toBe(true);
});

test("a mistake is shown the way Python shows it, and an endless loop can be stopped", async ({ page }) => {
  await page.goto("/learn/python/loops");
  await run(page).click();
  await expect(note(page)).toHaveText(t.change, { timeout: 60_000 });
  const code = box(page).getByRole("textbox");
  await code.fill("print(nmae)");
  await run(page).click();
  await expect(out(page)).toContainText("NameError: name 'nmae' is not defined");
  await expect(out(page)).toContainText("line 1");
  await expect(note(page)).toHaveText(t.wrong);

  await code.fill("while True:\n    pass");
  await run(page).click();
  await expect(note(page)).toHaveText(t.running);
  await box(page).getByRole("button", { name: t.stop }).click();
  await expect(note(page)).toHaveText(t.stopped);
  // and Python is there again for the next one
  await code.fill("print(6 * 7)");
  await run(page).click();
  await expect(out(page)).toHaveText(/^42\s*$/, { timeout: 60_000 });
});

test("a box gets what the ones above it leave behind", async ({ page }) => {
  await page.goto("/learn/python/sqlite");
  const last = page.locator("figure.code[data-run]").filter({ hasText: "careless" });
  const shown = await last.locator("xpath=following-sibling::*[1]").locator("samp").innerText();
  await last.getByRole("button", { name: t.run, exact: true }).click();
  await expect(last.getByRole("status")).toHaveText(t.change, { timeout: 60_000 });
  expect((await last.locator(".code-live samp").innerText()).trim()).toBe(shown.trim());
});

test("a program gets the libraries and the files it names", async ({ page }) => {
  await page.goto("/learn/maths/correlation");
  await expect(box(page)).toHaveAttribute("data-libs", /numpy/);
  const shown = await page.locator("figure.code[data-run] + .code-out samp").first().innerText();
  await run(page).click();
  await expect(note(page)).toHaveText(t.change, { timeout: 80_000 });
  expect((await out(page).innerText()).trim()).toBe(shown.trim());
  await page.goto("/learn/python/csv-files");
  await run(page).click();
  await expect(note(page)).toHaveText(t.change, { timeout: 60_000 });
});

test("the code can be typed in with a keyboard alone, and left again", async ({ page, isMobile }) => {
  test.skip(isMobile, "a phone has no Tab key");
  await page.goto("/learn/python/loops");
  await run(page).focus();
  await page.keyboard.press("Enter");
  await expect(note(page)).toHaveText(t.change, { timeout: 60_000 });
  const code = box(page).getByRole("textbox");
  await code.fill("");
  await code.focus();
  await page.keyboard.type("for n in range(2):");
  await page.keyboard.press("Enter");
  await page.keyboard.type("print(n)");
  await expect(code).toHaveValue("for n in range(2):\n    print(n)");
  await page.keyboard.press("Control+Enter");
  await expect(out(page)).toHaveText(/^0\s+1\s*$/);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Tab");
  await expect(code).not.toBeFocused();
});
