import { expect, test } from "./support";

for (const path of ["/", "/projects/dashprise/"]) {
  test(`an alarm is taken in charge and resolved on ${path}`, async ({ page }) => {
    await page.goto(path);
    const widget = page.locator(
      'article[data-project="dashprise"], #band[data-project="dashprise"]',
    );
    const button = widget.getByRole("button");
    await expect(widget).toContainText("Simulated data");

    const shapes: (string | null)[] = [];
    for (const [status, action] of [
      ["Alarm in Bologna", "Take charge"],
      ["Being handled", "Resolve"],
      ["All sites healthy", "Raise an alarm"],
    ] as const) {
      await expect(widget.getByRole("status")).toHaveText(status);
      await expect(button).toHaveText(action);
      const marker = widget.locator("[data-marker]:visible");
      await expect(marker).toHaveCount(1);
      shapes.push(await marker.getAttribute("data-marker"));
      await button.press("Enter");
      await expect(button).toBeFocused();
    }
    await expect(widget.getByRole("status")).toHaveText("Alarm in Bologna");
    expect(new Set(shapes).size).toBe(3);
  });
}
