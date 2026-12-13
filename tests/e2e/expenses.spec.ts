import type { Page } from "@playwright/test";
import { expect, test } from "./support";

const widgetOn = (page: Page) =>
  page.locator('article[data-project="expenses"], #band[data-project="expenses"]');

for (const path of ["/", "/projects/expenses/"]) {
  test(`an item goes on the receipt on ${path}`, async ({ page }) => {
    await page.goto(path);
    const widget = widgetOn(page);
    await expect(widget).toContainText("Sample data");
    await expect(widget.locator("[data-total]")).toHaveText("€1.30");

    await widget.getByRole("button", { name: "Add item" }).click();
    await expect(widget.getByRole("list", { name: "Receipt" }).getByRole("listitem")).toHaveText([
      /Coffee\s*€1\.30/,
      /Train\s*€6\.40/,
    ]);
    await expect(widget.locator("[data-total]")).toHaveText("€7.70");
    await expect(widget.getByRole("status")).toHaveText("Train, €6.40. Total €7.70");
  });
}

test("a long receipt keeps its size and explains its total", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  const widget = widgetOn(page);
  const height = async () => (await widget.boundingBox())?.height;
  const atFirst = await height();
  const press = (times: number) =>
    widget.getByRole("button").evaluate((button: HTMLButtonElement, count) => {
      for (let i = 0; i < count; i += 1) button.click();
    }, times);

  await press(5);
  await expect(widget).toContainText("2 earlier items");
  expect(await height()).toBe(atFirst);

  await press(195);
  await expect(widget).toContainText("197 earlier items");
  await expect(widget.getByRole("list", { name: "Receipt" }).getByRole("listitem")).toHaveCount(4);
  await expect(widget.locator("[data-total]")).toHaveText("€1,661.30");
  expect(await height()).toBe(atFirst);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
  expect(
    await widget.evaluate(
      (tile) =>
        [...tile.querySelectorAll("*")].filter(
          (element) =>
            element.scrollWidth > element.clientWidth + 1 &&
            getComputedStyle(element).display !== "inline" &&
            !element.matches(".visually-hidden"),
        ).length,
    ),
  ).toBe(0);
});
