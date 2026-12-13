import { expect, projects, test } from "./support";

test.use({ javaScriptEnabled: false });

test("the desktop makes sense without scripts", async ({ page }) => {
  await page.goto("/");
  for (const text of ["99.4", "Alarm in Bologna"]) {
    await expect(page.getByText(text)).toBeVisible();
  }
  await expect(page.locator("[data-total]")).toHaveText("€1.30");

  // Controls that would do nothing, and a clock that would be wrong.
  await expect(page.locator("input[type=range]")).toBeHidden();
  await expect(page.locator("button", { hasText: "Add item" })).toBeHidden();
  await expect(page.locator("button", { hasText: "Take charge" })).toBeHidden();
  for (const hand of await page.locator("[data-hand]").all()) await expect(hand).toBeHidden();
});

test("a search works without scripts", async ({ page }) => {
  await page.route("**/PaperSieve/**", (route) =>
    route.fulfill({ body: "ok", contentType: "text/html" }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL("/PaperSieve/?q=graph+neural+networks");
});

for (const id of projects) {
  test(`${id} opens without scripts`, async ({ page }) => {
    await page.goto("/");
    await page.locator(`article[data-project="${id}"] h2 a`).click();
    await expect(page).toHaveURL(`/projects/${id}/`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}
