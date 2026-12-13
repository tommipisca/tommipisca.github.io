import { expect, test } from "./support";

test("a search opens PaperSieve with the same words", async ({ page }) => {
  await page.route("**/PaperSieve/**", (route) =>
    route.fulfill({ body: "ok", contentType: "text/html" }),
  );
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Search arXiv papers" }).fill("R&D #1 c++ Poincaré");
  await page.getByRole("button", { name: "Search" }).click();
  await page.waitForURL("**/PaperSieve/?**");
  expect(new URL(page.url()).searchParams.get("q")).toBe("R&D #1 c++ Poincaré");
});

test("an empty search stays on the home", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox").fill("");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.locator("input:invalid")).toBeFocused();
  await expect(page).toHaveURL("/");
});

test("the page shows a screenshot instead of the widget", async ({ page }) => {
  await page.goto("/projects/papersieve/");
  const screenshot = page.locator("#band").getByRole("img", { name: /Search results/ });
  await expect(screenshot).toBeVisible();
  expect(
    await screenshot.evaluate((image: HTMLImageElement) => image.naturalWidth),
  ).toBeGreaterThan(0);
  await expect(page.getByRole("searchbox")).toHaveCount(0);
});
