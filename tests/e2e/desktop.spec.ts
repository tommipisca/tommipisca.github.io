import { expect, test } from "./support";

for (const [width, columns] of [
  [1280, 4],
  [400, 2],
] as const) {
  test(`the desktop has ${columns} columns and no holes at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const { count, covered, total } = await page.locator(".desktop").evaluate((grid) => {
      const style = getComputedStyle(grid);
      const gap = parseFloat(style.rowGap);
      // Each box, and the grid, grown by half a gap on every side: then they tile exactly.
      const inner = {
        width:
          grid.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) + gap,
        height:
          grid.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) + gap,
      };
      const areas = [...grid.children].map((child) => {
        const box = child.getBoundingClientRect();
        return (box.width + gap) * (box.height + gap);
      });
      return {
        count: style.gridTemplateColumns.split(" ").length,
        covered: areas.reduce((sum, area) => sum + area, 0),
        total: inner.width * inner.height,
      };
    });
    expect(count).toBe(columns);
    expect(covered / total).toBeCloseTo(1, 2);
  });
}

test("the page order is the reading order", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([
    "PaperSieve",
    "Pinboard",
    "Expenses",
    "ExamsTrack",
    "Mesos",
    "DashPrise",
  ]);
});

test("the whole desktop fits a laptop window", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(800);
});
