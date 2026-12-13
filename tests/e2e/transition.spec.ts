import type { Page } from "@playwright/test";
import { expect, pages, projects, test } from "./support";

interface Arrival {
  animated: boolean;
  /** The parts of the page that move, as pseudo-elements. */
  parts: string[];
}

declare global {
  interface Window {
    arrival?: Promise<Arrival>;
  }
}

/** Records, on every page, how it was revealed. Call it before the first visit. */
async function watchArrivals(page: Page) {
  await page.addInitScript(() => {
    window.addEventListener("pagereveal", ({ viewTransition }) => {
      window.arrival = (async () => {
        if (!viewTransition) return { animated: false, parts: [] };
        await viewTransition.ready;
        const parts = document
          .getAnimations()
          .map(({ effect }) => (effect instanceof KeyframeEffect ? effect.pseudoElement : null))
          .filter((part) => part !== null);
        return { animated: true, parts };
      })();
    });
  });
}

const arrivalOn = async (page: Page, path: string) => {
  await expect(page).toHaveURL(path);
  // The address changes before the page is revealed.
  await page.waitForFunction(() => window.arrival !== undefined);
  return page.evaluate(() => window.arrival);
};

for (const id of projects) {
  test(`${id} grows into its page and back`, async ({ page }) => {
    const group = `::view-transition-group(project-${id})`;
    await watchArrivals(page);
    await page.goto("/");
    await page.locator(`article[data-project="${id}"] h2 a`).click();
    expect((await arrivalOn(page, `/projects/${id}/`))?.parts).toContain(group);

    await page.getByRole("link", { name: "Home", exact: true }).click();
    expect((await arrivalOn(page, "/"))?.parts).toContain(group);
  });
}

test("reduced motion gets an ordinary page change", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await watchArrivals(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Mesos" }).click();
  expect(await arrivalOn(page, "/projects/mesos/")).toEqual({ animated: false, parts: [] });
});

for (const path of pages) {
  test(`${path} uses each transition name once`, async ({ page }) => {
    await page.goto(path);
    const names = await page.evaluate(() =>
      [...document.querySelectorAll("body *")]
        .map((element) => getComputedStyle(element).viewTransitionName)
        .filter((name) => name !== "none"),
    );
    const expected = path === "/" ? projects.length : path === "/404.html" ? 0 : 1;
    expect(names).toHaveLength(expected);
    expect(new Set(names).size).toBe(expected);
  });
}
