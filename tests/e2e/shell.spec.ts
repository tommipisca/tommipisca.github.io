import { expect, pages, test } from "./support";

for (const path of pages) {
  test(`${path} describes itself and stores nothing`, async ({ page, context }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(/Tommaso Piscaglia/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{30,}/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      "https://tommipisca.github.io/social.png",
    );
    expect(await context.cookies()).toEqual([]);
    expect(
      await page.evaluate(async () => [
        localStorage.length,
        sessionStorage.length,
        (await indexedDB.databases()).length,
      ]),
    ).toEqual([0, 0, 0]);
  });

  test(`${path} has a strict security policy`, async ({ page, request }) => {
    await page.goto(path);
    const policy = page.locator('meta[http-equiv="content-security-policy"]');
    await expect(policy).toHaveAttribute("content", /default-src 'none'/);
    await expect(policy).not.toHaveAttribute("content", /unsafe-inline/);
    // The policy blocks style attributes. Scripts may still set a property.
    expect(await (await request.get(path)).text()).not.toMatch(/\sstyle=/);
  });
}

test("an unknown address leads back home", async ({ page, request }) => {
  expect((await request.get("/Nothing/here/")).status()).toBe(404);
  await page.goto("/404.html");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("There's no page here");
  await expect(page.getByRole("link", { name: "Go to the home page" })).toHaveAttribute(
    "href",
    "/",
  );
});

test("the introduction says who, what and where to write", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tommaso Piscaglia");
  await expect(page.getByText("I build tools I'd use myself.")).toBeVisible();
  await expect(
    page.getByText("Computer science and engineering at Politecnico di Milano, MSc 2026–2028"),
  ).toBeVisible();
  for (const [name, href] of [
    ["Email", "mailto:tommaso.piscaglia@gmail.com"],
    ["LinkedIn", "https://www.linkedin.com/in/tommaso-piscaglia-75986832b/"],
    ["GitHub", "https://github.com/tommipisca"],
  ] as const) {
    await expect(page.getByRole("link", { name })).toHaveAttribute("href", href);
  }
});

test("the wallpaper follows the system theme", async ({ page }) => {
  const wallpaper = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect(await wallpaper()).toBe("rgb(155, 166, 255)");
  await page.emulateMedia({ colorScheme: "dark" });
  expect(await wallpaper()).toBe("rgb(63, 71, 133)");
});

test("links to the site show a picture of it", async ({ page, request }) => {
  await page.goto("/");
  const property = (name: string) =>
    page.locator(`meta[property="og:image:${name}"]`).getAttribute("content");
  expect(await property("alt")).toBeTruthy();

  const answer = await request.get("/social.png");
  expect(answer.status()).toBe(200);
  expect(answer.headers()["content-type"]).toBe("image/png");
  const image = await answer.body();
  expect(image.length).toBeLessThan(300_000);
  // A PNG says its size right after its signature.
  expect(String(image.readUInt32BE(16))).toBe(await property("width"));
  expect(String(image.readUInt32BE(20))).toBe(await property("height"));
});
