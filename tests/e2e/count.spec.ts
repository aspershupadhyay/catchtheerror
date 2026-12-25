import { expect, test, type Page } from "@playwright/test";

// Visits are counted by a script that Cloudflare adds to a page while it's being sent (scripts/csp.mjs, "Counting visits" in
// docs/design-system.md). It isn't in our files, so it's added here the way Cloudflare does it, with a stand-in for the script itself.
const COUNTER = "https://static.cloudflareinsights.com/beacon.min.js/v0123456789abcdef";
const add = async (page: Page, path: string) => {
  await page.route(COUNTER, (r) => r.fulfill({ contentType: "text/javascript", headers: { "access-control-allow-origin": "*" }, body: 'navigator.sendBeacon("/cdn-cgi/rum", location.pathname);' }));
  await page.route("**/cdn-cgi/rum", (r) => r.fulfill({ status: 204 }));
  await page.route(`**${path}`, async (r) => {
    if (r.request().resourceType() !== "document") return r.continue();
    const res = await r.fetch();
    await r.fulfill({ response: res, body: (await res.text()).replace("</body>", `<script type="module" src="${COUNTER}" crossorigin="anonymous"></script></body>`) });
  });
};

test("a visit to a public page is counted, and the privacy page says so", async ({ page }) => {
  await add(page, "/learn/ai/tokens");
  const told = page.waitForRequest("**/cdn-cgi/rum");
  await page.goto("/learn/ai/tokens");
  expect((await told).postData()).toBe("/learn/ai/tokens");
  await page.goto("/privacy");
  await expect(page.locator("main")).toContainText("We count visits with Cloudflare Web Analytics");
  expect(await page.context().cookies()).toEqual([]);
});

test("the studio isn't counted", async ({ page }) => {
  await add(page, "/admin");
  let told = false;
  page.on("request", (r) => (told ||= r.url().includes("/cdn-cgi/rum")));
  const refused = page.waitForEvent("console", (m) => /beacon\.min\.js/.test(m.text()));
  await page.goto("/admin");
  await refused;
  expect(told).toBe(false);
});
