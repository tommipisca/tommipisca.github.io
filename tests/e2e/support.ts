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
 * What browsers may say about a page while it is being left. No one loses anything:
 * transition.spec.ts checks that the next page is animated when it should be.
 */
const FAREWELLS = [
  // Firefox, even when the transition runs.
  "Skipped ViewTransition due to document being hidden",
  // Chromium, when the next page has no transitions, like PaperSieve.
  "Transition was aborted because of invalid state. ViewTransition opt-in disabled",
];

/** A test that also fails on any console error, page error or request to another site. */
export const test = base.extend<{ cleanPage: undefined }>({
  cleanPage: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = [];
      const report = (text: string) => {
        if (!FAREWELLS.some((farewell) => text.includes(farewell))) problems.push(text);
      };
      page.on("pageerror", (error) => {
        report(error.message);
      });
      page.on("console", (message) => {
        if (message.type() === "error") report(message.text());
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
