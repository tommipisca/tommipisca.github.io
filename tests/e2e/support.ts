import { existsSync, readdirSync } from "node:fs";
import { test as base } from "@playwright/test";

export { expect } from "@playwright/test";

const content = new URL("../../src/content/projects/", import.meta.url);

/** The id of every project, read from its content file. */
export const projects = existsSync(content)
  ? readdirSync(content)
      .filter((file) => file.endsWith(".md"))
      .map((file) => file.slice(0, -".md".length))
  : [];

export const pages = ["/", "/404.html", ...projects.map((id) => `/projects/${id}/`)];

/**
 * Firefox may log this about the page being left, even when the transition to the
 * next page runs as it should (transition.spec.ts checks that it does).
 */
const LEFT_PAGE = "Skipped ViewTransition due to document being hidden";

/** A test that also fails on any console error, page error or request to another site. */
export const test = base.extend<{ cleanPage: undefined }>({
  cleanPage: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error" && !message.text().includes(LEFT_PAGE)) {
          problems.push(message.text());
        }
      });
      page.on("request", (request) => {
        const { origin, protocol } = new URL(request.url());
        if (protocol.startsWith("http") && origin !== baseURL) problems.push(request.url());
      });
      await use(undefined);
      base.expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
