import { expect, projects, test } from "./support";

for (const id of projects) {
  test(`${id} has a widget that leads to its page`, async ({ page }) => {
    await page.goto("/");
    await page
      .locator(`article[data-project="${id}"]`)
      .getByRole("heading", { level: 2 })
      .getByRole("link")
      .click();
    await expect(page).toHaveURL(`/projects/${id}/`);
  });

  test(`${id} has a complete page`, async ({ page }) => {
    await page.goto(`/projects/${id}/`);
    const band = page.locator("#band");
    await expect(band.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      band.getByRole("link", { name: /^(Open the site|Download for Windows|View the source)$/ }),
    ).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 2 })).toHaveText([
      "What it does",
      "How it's built",
    ]);
    await expect(
      page.getByRole("list", { name: "What it does" }).getByRole("listitem"),
    ).toHaveCount(3);
    await expect(page.locator('a[href^="https://github.com/tommipisca/"]').first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Home", exact: true })).toHaveAttribute(
      "href",
      "/",
    );
  });
}

test("the next project leads through all of them and back", async ({ page }) => {
  const [first] = projects;
  await page.goto(`/projects/${first}/`);
  const visited = new Set<string>();
  while (visited.size < projects.length) {
    visited.add(new URL(page.url()).pathname);
    const next = page.getByRole("link", { name: /^Next project/ });
    const href = await next.getAttribute("href");
    await next.click();
    await expect(page).toHaveURL(href ?? "");
  }
  expect([...visited].sort()).toEqual(projects.map((id) => `/projects/${id}/`).sort());
  await expect(page).toHaveURL(`/projects/${first}/`);
});

test("the missing page leads to every project", async ({ page }) => {
  await page.goto("/404.html");
  for (const id of projects) {
    await expect(page.locator(`a[href="/projects/${id}/"]`)).toBeVisible();
  }
});
