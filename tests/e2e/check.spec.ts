import { expect, test } from "@playwright/test";

// Typing the answer to an exercise and being told if it's right (components/mdx/kit/Check.tsx).
test("an answer that's a number can be typed in and checked, and it's never given away", async ({ page }) => {
  await page.goto("/learn/maths/derivatives");
  await expect(page.locator("html")).toHaveAttribute("data-ready", "");
  // "How fast is the car going at 6 seconds, and how far has it gone?" 12 metres a second, and 36 metres
  const box = page.locator(".try", { hasText: "at 6 seconds" });
  const mine = box.getByLabel("Your answer");
  const said = box.locator("output");
  const say = async (text: string) => {
    await mine.fill(text);
    await mine.press("Enter");
  };
  await say("30");
  await expect(said).toHaveText("Not that one. Try again, or look at the answer.");
  await say("120");
  await expect(said).toHaveText(/point goes/);
  await say("12");
  await expect(said).toHaveText("12 metres a second is right. One more to find.");
  await mine.fill("36 m");
  await expect(said).toHaveText("");
  await box.getByRole("button", { name: "Check" }).click();
  await expect(said).toHaveText("36 metres is right, and that’s all of them.");
  await expect(box.locator("details")).not.toHaveAttribute("open", "");
  // an exercise without a number to find is as it was
  await expect(page.locator(".try").filter({ hasNot: page.locator("form") }).or(page.locator(".try form")).first()).toBeVisible();
});
