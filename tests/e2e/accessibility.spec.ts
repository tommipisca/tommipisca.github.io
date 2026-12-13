import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, pages, test } from "./support";

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/** Everything that sticks out of the page, or has text cut off. */
function overflowing(page: Page) {
  return page.evaluate(() => {
    const cut = [...document.querySelectorAll<HTMLElement>("body *")].filter(
      (element) =>
        element.checkVisibility() &&
        element.textContent.trim() !== "" &&
        !element.closest("svg, .visually-hidden") &&
        getComputedStyle(element).display !== "inline" &&
        element.scrollWidth > element.clientWidth + 1,
    );
    const root = document.documentElement;
    return [
      ...(root.scrollWidth > root.clientWidth ? ["the page"] : []),
      ...cut.map(
        ({ tagName, className, textContent }) =>
          `${tagName}.${className}: ${textContent.trim().slice(0, 60)}`,
      ),
    ];
  });
}

for (const path of pages) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${path} has no accessibility violations (${colorScheme})`, async ({ page }) => {
      // Without motion, so that nothing is measured halfway through.
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
      expect(
        violations.map(({ id, nodes }) => [id, ...nodes.map(({ target }) => target.join(" "))]),
      ).toEqual([]);
    });
  }

  for (const width of [320, 240]) {
    test(`${path} fits ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      expect(await overflowing(page)).toEqual([]);
    });
  }

  test(`${path} can be used with the keyboard alone`, async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "Whether Tab reaches links is a system setting");
    await page.goto(path);
    const controls = await page.evaluate(() => {
      const all = [...document.querySelectorAll<HTMLElement>("a[href], button, input")];
      all.forEach((element, index) => (element.dataset["stop"] = String(index)));
      return all.length;
    });
    expect(controls).toBeGreaterThan(0);

    for (let index = 0; index < controls; index += 1) {
      await page.keyboard.press("Tab");
      const focused = await page.evaluate(() => {
        const element = document.activeElement;
        if (!(element instanceof HTMLElement)) return null;
        const canvas = document.createElement("canvas").getContext("2d", {
          willReadFrequently: true,
        });
        const luminance = (color: string) => {
          if (!canvas) return 0;
          canvas.fillStyle = color;
          canvas.fillRect(0, 0, 1, 1);
          const [r = 0, g = 0, b = 0] = [...canvas.getImageData(0, 0, 1, 1).data].map((part) => {
            const value = part / 255;
            return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const style = getComputedStyle(element);
        // The outline is drawn outside the element, or inside it with a negative offset.
        let behind: Element | null =
          parseFloat(style.outlineOffset) < 0 ? element : element.parentElement;
        while (behind && getComputedStyle(behind).backgroundColor === "rgba(0, 0, 0, 0)") {
          behind = behind.parentElement;
        }
        const [light = 0, dark = 0] = [
          luminance(style.outlineColor),
          luminance(getComputedStyle(behind ?? document.body).backgroundColor),
        ].sort((a, b) => b - a);
        return {
          stop: element.dataset["stop"],
          outline: style.outlineStyle === "solid" && parseFloat(style.outlineWidth) >= 2,
          contrast: (light + 0.05) / (dark + 0.05),
          name: element.textContent.trim() || element.id,
        };
      });
      expect(focused).toMatchObject({ stop: String(index), outline: true });
      expect(focused?.contrast, focused?.name).toBeGreaterThanOrEqual(3);
    }
  });
}

/** Text and controls that end up outside their widget, on any side. */
function outsideTheirWidget(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll(".introduction, article")].flatMap((widget) => {
      const box = widget.getBoundingClientRect();
      return [...widget.querySelectorAll<HTMLElement>("h1, h2, p, li, label, span, input, button")]
        .filter((element) => element.checkVisibility() && !element.closest(".visually-hidden"))
        .filter((element) => {
          const { top, right, bottom, left } = element.getBoundingClientRect();
          return (
            top < box.top - 1 ||
            left < box.left - 1 ||
            right > box.right + 1 ||
            bottom > box.bottom + 1
          );
        })
        .map((element) => `${element.tagName}: ${element.textContent.trim() || element.id}`);
    }),
  );
}

test.describe("with text at 200%", () => {
  test.use({ bypassCSP: true });

  for (const width of [1280, 768, 400, 320]) {
    test(`the desktop stays readable at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      // Without emergency breaks, a word that does not fit sticks out and is found.
      await page.addStyleTag({
        content: "html { font-size: 200%; } body { overflow-wrap: normal; }",
      });
      for (let items = 0; items < 6; items += 1) {
        await page.getByRole("button", { name: "Add item" }).click();
      }
      expect(await outsideTheirWidget(page)).toEqual([]);
      expect(await overflowing(page)).toEqual([]);
      // Room for a word: 5 times the text size, which is now 32px.
      const search = await page.getByRole("searchbox").boundingBox();
      expect(search?.width).toBeGreaterThanOrEqual(160);
    });
  }

  for (const path of pages) {
    test(`${path} still fits`, async ({ page }) => {
      await page.goto(path);
      await page.addStyleTag({ content: "html { font-size: 200%; }" });
      expect(await overflowing(page)).toEqual([]);
    });
  }
});

test.describe("on a touch screen", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "Only Chromium emulates one");
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 812 } });

  for (const path of pages) {
    test(`${path} has targets of at least 44px`, async ({ page }) => {
      await page.goto(path);
      expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("a[href], button, input")]
          .map((element) => {
            const covers = getComputedStyle(element, "::after").position === "absolute";
            const target = covers ? (element.closest("article") ?? element) : element;
            const { width, height } = target.getBoundingClientRect();
            return { name: element.textContent.trim() || element.id, width, height };
          })
          .filter(({ width, height }) => Math.min(width, height) < 43.9),
      );
      expect(small).toEqual([]);
    });
  }
});

test("the desktop keeps its edges in forced colors", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Only Chromium emulates forced colors");
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/");
  const edges = await page.evaluate(() =>
    [...document.querySelectorAll('article[data-grows="tile"]')].map((widget) => {
      const { borderTopWidth, borderTopColor, backgroundColor } = getComputedStyle(widget);
      return borderTopWidth === "1px" && borderTopColor !== backgroundColor;
    }),
  );
  expect(edges.length).toBeGreaterThan(0);
  expect(edges).not.toContain(false);
  await expect(page.getByRole("slider")).toHaveCSS("appearance", "auto");
});
