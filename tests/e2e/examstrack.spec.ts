import type { Page } from "@playwright/test";
import { projectedMark } from "../../src/widgets/examstrack/mark";
import { expect, test } from "./support";

const widgetOn = (page: Page) =>
  page.locator('article[data-project="examstrack"], #band[data-project="examstrack"]');
const sliderOn = (page: Page) => page.getByRole("slider", { name: "If the next exam goes" });

for (const path of ["/", "/projects/examstrack/"]) {
  test(`the next grade changes the mark on ${path}`, async ({ page }) => {
    await page.goto(path);
    const widget = widgetOn(page);
    await expect(widget).toContainText("Before the final project");
    await expect(widget).toContainText("Sample data: average 27 over 72 credits");
    await expect(widget).toContainText("99.4");
    await expect(sliderOn(page)).toHaveValue("28");

    await sliderOn(page).press("ArrowLeft");
    await expect(widget).toContainText("99.0");
    await expect(widget.getByRole("status")).toHaveText("99.0 out of 110");
  });
}

test("the slider goes from 18 to 30", async ({ page }) => {
  await page.goto("/");
  await sliderOn(page).press("Home");
  await expect(widgetOn(page)).toContainText("95.3");
  await sliderOn(page).press("End");
  await expect(widgetOn(page)).toContainText("100.2");
});

test("the mark agrees with the slider after a reload", async ({ page }) => {
  await page.goto("/");
  await sliderOn(page).press("End");
  await page.reload();
  const grade = Number(await sliderOn(page).inputValue());
  await expect(widgetOn(page)).toContainText(projectedMark(grade));
});

test("the mark agrees with the slider on the way back", async ({ page }) => {
  await page.goto("/");
  await sliderOn(page).press("End");
  await page.getByRole("link", { name: "Mesos" }).click();
  await expect(page).toHaveURL("/projects/mesos/");
  await page.goBack();
  await expect(page).toHaveURL("/");
  const grade = Number(await sliderOn(page).inputValue());
  await expect(widgetOn(page)).toContainText(projectedMark(grade));
});

test("missing the slider does not open the page", async ({ page }) => {
  await page.goto("/");
  const box = await sliderOn(page).boundingBox();
  if (!box) throw new Error("The slider is not on the page");
  await page.mouse.click(box.x + box.width / 2, box.y - 4);
  await page.waitForTimeout(300);
  await expect(page).toHaveURL("/");
});
