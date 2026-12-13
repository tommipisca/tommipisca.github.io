import type { Page } from "@playwright/test";
import { expect, test } from "./support";

const clockAt = (page: Page, time: string) => page.getByRole("img", { name: `${time} in Milan` });

async function setHidden(page: Page, hidden: boolean) {
  await page.evaluate((value) => {
    Object.defineProperty(document, "hidden", { configurable: true, value });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
}

for (const path of ["/", "/projects/pinboard/"]) {
  test(`the clock moves with the minute on ${path}`, async ({ page }) => {
    await page.clock.install({ time: "2026-12-13T14:07:30Z" });
    await page.goto(path);
    await expect(clockAt(page, "15:07")).toBeVisible();
    await page.clock.runFor(31_000);
    await expect(clockAt(page, "15:08")).toBeVisible();
    await page.clock.runFor(60_000);
    await expect(clockAt(page, "15:09")).toBeVisible();
  });
}

test("the clock stops while hidden and is right again afterwards", async ({ page }) => {
  await page.clock.install({ time: "2026-12-13T14:07:30Z" });
  await page.goto("/");
  await expect(clockAt(page, "15:07")).toBeVisible();
  await setHidden(page, true);
  await page.clock.pauseAt("2026-12-13T17:30:00Z");
  await expect(clockAt(page, "15:07")).toBeVisible();
  await setHidden(page, false);
  await expect(clockAt(page, "18:30")).toBeVisible();
});

test("the clock catches up after the computer sleeps", async ({ page }) => {
  await page.clock.install({ time: "2026-12-13T14:07:30Z" });
  await page.goto("/");
  await expect(clockAt(page, "15:07")).toBeVisible();
  // Time goes on without timers, and the page is never told that it was hidden.
  await page.clock.setSystemTime("2026-12-13T17:30:05Z");
  await expect(clockAt(page, "18:30")).toBeVisible();
});

for (const id of ["pinboard", "mesos"]) {
  test(`${id} opens from anywhere on its widget`, async ({ page }) => {
    await page.goto("/");
    await page.locator(`article[data-project="${id}"]`).click({ position: { x: 60, y: 40 } });
    await expect(page).toHaveURL(`/projects/${id}/`);
  });
}
