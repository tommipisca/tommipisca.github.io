# Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the portfolio for `https://tommipisca.github.io`: a home that works as a desktop of widgets, and one showcase page per project.

**Architecture:** Astro builds plain HTML pages. A project is one Markdown file (text and links) plus one widget folder (markup, colors, logic); the home and the project page both find them by the project's id. Widget logic is pure TypeScript, tested without a browser; a small script in each widget connects it to the page.

**Tech Stack:** Astro 7, TypeScript 6, Vitest 5, Playwright with axe, ESLint 10, Prettier 3, GitHub Actions, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-13-portfolio-design.md`

## Global Constraints

- Code, comments, interface, commits and documentation in English. Commit author is the configured git identity only: no `Co-Authored-By`, no mention of AI tools.
- Work on the branch `feat/portfolio`. **Do not create a GitHub repository, push, or turn Pages on**: that needs Tommaso's go-ahead.
- WCAG 2.2 AA. Targets at least 24px, 44px when `pointer: coarse`. No horizontal scrolling at 320px.
- Sizes in `rem`; no fixed height on anything that holds text. No shadows, no gradients except the slider fill.
- Stores nothing. No third-party scripts, styles, fonts or requests.
- **No `style="..."` attributes**: the security policy blocks them. Use classes, `data-*` attributes and SVG attributes. Setting a custom property from a script is allowed.
- Colors: lavender `#9ba6ff`, dusk `#3f4785`, ink `#101829`, bone `#ece8dd`, lime `#c6f44e`, mint `#50e5a8`, deep teal `#16404a`, blue `#2f56d6`, amber `#ff9f0a`. PaperSieve's button is its own yellow, `#f2b705`. DashPrise's status colors are its own: alarm `#c62f37`, healthy `#1c854a`.
- One typeface: Familjen Grotesk, weights 400 to 700.
- Node 24 (`.nvmrc`), `"engines": { "node": ">=24.16" }`.
- Browser tests run against the built site, because the development server has no security policy.

### Checked before writing this plan

A throwaway project with these versions confirmed, in Chromium, Firefox 162 and WebKit: the security policy with script and style hashes; `view-transition-name: var(--shared)` growing an element across two pages, and no transition with reduced motion; `@media (scripting: none)` matching when JavaScript is off; `import.meta.glob` finding widgets and their CSS; a build that stops when a widget is missing; `404.html` served with status 404.

On this PC, Playwright's Firefox fails with `spawn UNKNOWN` when started from the desktop app. Copy `%LOCALAPPDATA%\ms-playwright\firefox-*` into `node_modules/.browsers` and run Firefox alone with `PLAYWRIGHT_BROWSERS_PATH` set to that folder.

## Review Focus

1. **Coming back to the home.** Firefox keeps the slider's position on reload, so the mark must be read from the slider, not from 28. Pinned in Task 4.
2. **A long visit.** The clock must be right after the computer sleeps or the tab was hidden, at midnight (`00:05`, never `24:05`) and in summer time. Pinned in Task 3.
3. **Adding items for a while.** The receipt must not grow without end or overflow, and its lines must still explain the total. Pinned in Task 5.
4. **Searches with `&`, `#`, `+` or accents.** They must reach PaperSieve whole. Pinned in Task 2.
5. **Large text.** With the browser's font at 200%, nothing on the desktop may be cut or overlap. Pinned in Task 8.

## Files

| Path | Responsibility |
| --- | --- |
| `astro.config.ts` | Address, security policy, font |
| `src/content.config.ts`, `src/content/projects/<id>.md` | What a project is, and one file for each |
| `src/widgets/<id>/Widget.astro` | The widget's markup and script |
| `src/widgets/<id>/theme.css` | Its colors and its transition name |
| `src/widgets/<id>/*.ts`, `*.test.ts` | Its logic and unit tests |
| `src/widgets/index.ts` | Finds a widget by project id |
| `src/widgets/announce.ts` | Tells screen readers about a change, once it settles |
| `src/layouts/Page.astro`, `src/styles/global.css` | Head, wallpaper, tokens, focus, transition |
| `src/components/Introduction.astro` | Name, studies, contacts |
| `src/pages/index.astro`, `projects/[id].astro`, `404.astro` | The pages |
| `tests/e2e/support.ts`, `*.spec.ts` | Browser tests |
| `scripts/social-image.ts`, `scripts/check-links.ts` | Sharing image; external links |
| `.github/workflows/site.yml` | Checks and publishing |

---

### Task 1: The shell

**Files:**
- Create: `package.json`, `.nvmrc`, `.gitignore`, `.gitattributes`, `.prettierrc.json`, `.prettierignore`, `eslint.config.js`, `tsconfig.json`, `vitest.config.ts`, `playwright.config.ts`, `astro.config.ts`, `LICENSE`, `public/favicon.svg`, `src/layouts/Page.astro`, `src/styles/global.css`, `src/components/Introduction.astro`, `src/pages/index.astro`, `src/pages/404.astro`
- Test: `tests/e2e/support.ts`, `tests/e2e/shell.spec.ts`

**Interfaces:**
- Produces: `Page.astro` with props `{ title: string; description: string; firstPaint?: string }` (`firstPaint` is the id of an element to wait for) and a default slot.
- Produces: `tests/e2e/support.ts` exporting `projects: string[]` (ids, read from `src/content/projects/*.md`, empty for now), `pages: string[]` (`"/"`, `"/404.html"`, `/projects/<id>/`), `expect`, and a `test` whose automatic fixture fails a test on any console error, page error or request to another origin.
- Produces: CSS tokens `--wallpaper`, `--on-wallpaper`, `--page`, `--on-page`, and one token per color (`--ink`, `--bone`, ...).

- [ ] **Step 1: Set up the tools.** Take `.gitattributes`, `LICENSE` (2026), Prettier width 100 and the strict `typescript-eslint` rules from `../PaperSieve`. Add `prettier-plugin-astro` and `eslint-plugin-astro`; type-checked rules apply to `.ts` only. `tsconfig.json` extends `astro/tsconfigs/strictest`. Scripts: `dev`, `build`, `preview` (`astro preview --port 4321`), `lint`, `format`, `format:check`, `typecheck` (`astro check`), `test` (`vitest run`, only `src/**/*.test.ts`, `--passWithNoTests`), `test:e2e`, and `check`, which runs format, lint, types, unit tests and build. Playwright uses three browsers as in PaperSieve and `http://localhost:4321`.

- [ ] **Step 2: Write the failing tests** in `shell.spec.ts`

```ts
for (const path of pages) {
  test(`${path} describes itself and stores nothing`, async ({ page, context }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(/Tommaso Piscaglia/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{30,}/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content", "https://tommipisca.github.io/social.png");
    expect(await context.cookies()).toEqual([]);
    expect(await page.evaluate(async () => [
      localStorage.length, sessionStorage.length, (await indexedDB.databases()).length,
    ])).toEqual([0, 0, 0]);
  });
}

test("the policy blocks injected scripts", async ({ page }) => {
  await page.goto("/");
  const policy = page.locator('meta[http-equiv="content-security-policy"]');
  await expect(policy).toHaveAttribute("content", /default-src 'none'/);
  await expect(policy).not.toHaveAttribute("content", /unsafe-inline/);
});

test("an unknown address leads back home", async ({ page, request }) => {
  expect((await request.get("/Nothing/here/")).status()).toBe(404);
  await page.goto("/404.html");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("There's no page here");
  await expect(page.getByRole("link", { name: "Go to the home page" })).toHaveAttribute("href", "/");
});

test("the introduction says who, what and where to write", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tommaso Piscaglia");
  await expect(page.getByText("I build tools I'd use myself.")).toBeVisible();
  await expect(page.getByText(
    "Computer science and engineering at Politecnico di Milano, MSc 2026–2028")).toBeVisible();
  for (const [name, href] of [
    ["Email", "mailto:tommaso.piscaglia@gmail.com"],
    ["LinkedIn", "https://www.linkedin.com/in/tommaso-piscaglia-75986832b/"],
    ["GitHub", "https://github.com/tommipisca"],
  ] as const) await expect(page.getByRole("link", { name })).toHaveAttribute("href", href);
});

test("the wallpaper follows the system theme", async ({ page }) => {
  const wallpaper = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect(await wallpaper()).toBe("rgb(155, 166, 255)");
  await page.emulateMedia({ colorScheme: "dark" });
  expect(await wallpaper()).toBe("rgb(63, 71, 133)");
});
```

- [ ] **Step 3: Run** `npm run test:e2e -- shell`. Expected: FAIL, no pages to serve.

- [ ] **Step 4: Write `astro.config.ts`**

```ts
export default defineConfig({
  site: "https://tommipisca.github.io",
  trailingSlash: "always",
  markdown: { syntaxHighlight: false }, // it writes style attributes, which the policy blocks
  security: {
    csp: {
      directives: ["default-src 'none'", "img-src 'self'", "font-src 'self'", "base-uri 'none'", "form-action 'self'"],
    },
  },
  fonts: [{
    provider: fontProviders.local(),
    name: "Familjen Grotesk",
    cssVariable: "--font",
    fallbacks: ["sans-serif"],
    options: { variants: [{
      src: ["@fontsource-variable/familjen-grotesk/files/familjen-grotesk-latin-wght-normal.woff2"],
      weight: "400 700",
      style: "normal",
    }] },
  }],
});
```

- [ ] **Step 5: Write the layout, styles and pages.** `Page.astro` holds charset, viewport, `color-scheme`, title (`<title> | Tommaso Piscaglia`; the home is `Tommaso Piscaglia`), description, canonical address, Open Graph title, description, address and image, favicon and `<Font cssVariable="--font" preload />`. Themes use `color-scheme: light dark` with `light-dark()`. The page background is lavender/dusk on the home and 404, white/dusk on project pages. Focus ring: `3px solid currentColor`, offset 3px. The 404 links to the home.

- [ ] **Step 6: Run** `npm run check && npm run test:e2e -- shell`. Expected: PASS in three browsers.

- [ ] **Step 7: Commit** `feat: add the site shell with its security policy and introduction`

---

### Task 2: The first project, from the home to its page (PaperSieve)

**Files:**
- Create: `src/content.config.ts`, `src/content/projects/papersieve.md`, `src/content/projects/papersieve.png` (copy of `../PaperSieve/docs/screenshot.png`, 1280 x 800), `src/widgets/index.ts`, `src/widgets/papersieve/Widget.astro`, `src/widgets/papersieve/theme.css`, `src/pages/projects/[id].astro`
- Modify: `src/pages/index.astro`, `src/pages/404.astro`
- Test: `tests/e2e/projects.spec.ts`, `tests/e2e/papersieve.spec.ts`

**Interfaces:**
- Consumes: `Page.astro`, `support.ts`.
- Produces: the `projects` collection, a `z.strictObject`:

```ts
{
  name: string; order: number; size: "small" | "flexible" | "medium" | "tall" | "large";
  grows: "tile" | "object";              // what grows into the page; default "tile"
  sentence: string;                      // beside the name, and the page description
  action: { label: "Open the site" | "Download for Windows" | "View the source"; href: url };
  note?: string;                         // under the action
  points: [string, string, string];
  repository: url;
  screenshot?: { src: image(); alt: string };
}
// The Markdown body is the text under "How it's built".
```

- Produces: `widgetFor(id: string)` in `src/widgets/index.ts`, returning the Astro component or throwing `Project "<id>" has no widget: add src/widgets/<id>/Widget.astro`. It also loads every `theme.css`. Both use `import.meta.glob(..., { eager: true })`.
- Produces, for every `Widget.astro`: no props, and a slot named `name`, where the home puts `<h2><a>`. The project page leaves it empty, because the name is already in its `h1`.
- Produces, for every `theme.css`: `[data-project="<id>"] { --surface; --on-surface; --shared: project-<id>; }`.
- Produces: on the home, `<article class="widget" data-project data-size data-grows>`; on the page, `<section id="band" data-project data-grows>`. In a widget with `grows: object`, one element has `data-object`.

- [ ] **Step 1: Write the failing tests**

`projects.spec.ts`, for every id in `projects`, so each later task is covered by adding its files:

```ts
test(`${id} has a widget that leads to its page`, async ({ page }) => {
  await page.goto("/");
  await page.locator(`article[data-project="${id}"]`).getByRole("heading", { level: 2 }).getByRole("link").click();
  await expect(page).toHaveURL(`/projects/${id}/`);
});

test(`${id} has a complete page`, async ({ page }) => {
  await page.goto(`/projects/${id}/`);
  const band = page.locator("#band");
  await expect(band.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(band.getByRole("link", { name: /^(Open the site|Download for Windows|View the source)$/ })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["What it does", "How it's built"]);
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(3);
  await expect(page.locator(`a[href^="https://github.com/tommipisca/"]`).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Home", exact: true })).toHaveAttribute("href", "/");
});
```

Two more tests: following "Next project" from the first page visits every project once and returns to the first; the 404 page links to every project.

`papersieve.spec.ts`:

```ts
test("a search opens PaperSieve with the same words", async ({ page }) => {
  await page.route("**/PaperSieve/**", (route) => route.fulfill({ body: "ok", contentType: "text/html" }));
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Search arXiv papers" }).fill("R&D #1 c++ Poincaré");
  await page.getByRole("button", { name: "Search" }).click();
  await page.waitForURL("**/PaperSieve/?**");
  expect(new URL(page.url()).searchParams.get("q")).toBe("R&D #1 c++ Poincaré");
});

test("an empty search stays on the home", async ({ page }) => { /* clear, press Search, URL is still "/" */ });

test("the page shows a screenshot instead of the widget", async ({ page }) => {
  await page.goto("/projects/papersieve/");
  await expect(page.locator("#band").getByRole("img", { name: /Search results/ })).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveCount(0);
});
```

- [ ] **Step 2: Run** `npm run test:e2e -- projects papersieve`. Expected: FAIL, no project file.

- [ ] **Step 3: Write the collection, `widgetFor`, the widget and both pages.** The widget is `<form action="/PaperSieve/" method="get">` with `<input type="search" name="q" required maxlength="300">`, starting with "graph neural networks". The page has, in order: link "Home"; band (name, sentence, action, note, and the screenshot or the widget); points; body; links to the source and the next project. The source link is left out when the main action already is "View the source". The screenshot is an Astro `<Image>` with `widths={[480, 960, 1280]}` and `priority`. Text from the table below.

- [ ] **Step 4: Lay out the home.** A grid inside a container at most 75rem wide. Four columns and rows of at least 9.25rem; the rows share the height of the window when there is room. Below 35rem of grid width, two columns; below 16rem (a phone with very large text), one. Spans (wide x tall): small and flexible 1x1, medium 2x1, tall 1x2, large 2x2; the introduction is 2x2. In two columns: tall becomes 1x1, flexible 2x1, large and the introduction 2 wide and 1 tall. In one column everything is 1x1. Widgets without `button` or `input` (`:not(:has(...))`) are clickable all over, through the name link's `::after`.

- [ ] **Step 5: Run** `npm run check && npm run test:e2e`. Expected: PASS.

- [ ] **Step 6: Commit** `feat: add project pages and the PaperSieve widget`

#### Text of the project pages (Tasks 2 to 6)

| | Order, size | Sentence | Main action | Note |
| --- | --- | --- | --- | --- |
| PaperSieve | 1, medium | Search arXiv papers, keep the ones worth reading and let the rest go. | Open the site: `https://tommipisca.github.io/PaperSieve/` | - |
| Pinboard | 2, small, grows: object | macOS-style widgets for your Windows desktop. | Download for Windows: `https://github.com/tommipisca/Pinboard/releases/latest` | For Windows 10 or later. The installer is not signed: if SmartScreen warns you, choose More info, then Run anyway. |
| Expenses | 3, tall | Know where your money goes each month. | View the source | For iPhone and iPad. The app is in Italian. |
| ExamsTrack | 4, large | Plan your exams and see the graduation mark you're heading for. | Download for Windows: `https://github.com/tommipisca/ExamsTrack/releases/latest` | The app is in Italian and follows the Italian university system. The installer is not signed: if SmartScreen warns you, choose More info, then Run anyway. |
| Mesos | 5, flexible | The board game Mesos, brought to the screen in Java. | View the source | The drawing here is original. The game and its artwork belong to their publisher. |
| DashPrise | 6, medium | One dashboard for a company's day-to-day work. | View the source | A personal project. The status of the sites is simulated. |

Repositories are `https://github.com/tommipisca/<Name>`; Mesos is `https://github.com/tommipisca/ing-sw-2026-piscaglia-polise-pellizzari-polinelli`.

**PaperSieve.** Points: Search by keyword, author or both, and narrow the results to one field. / Judge each paper from its abstract, with your words highlighted. / Export what you kept as a `.bib` file for Zotero, Mendeley or LaTeX. Built: A static site in TypeScript, with no framework and no server. The browser talks straight to OpenAlex, which finds the papers, and what you keep stays in your browser. It is tested for accessibility in Chromium, Firefox and WebKit. Screenshot text: the alt text in PaperSieve's README.

**Pinboard.** Points: Eight widgets: clock, world clock, calendar, countdown, time progress, system, photo frame and now playing. / Choose size, theme, colors and transparency, with a live preview. / Updates itself when a new version comes out. Built: Written in C# with .NET 8 and WPF. The widgets sit just above the desktop and below every other window, and they stay visible even with Show desktop.

**Expenses.** Points: See each month's spending by tag, compared with the same day of the month before. / Get a warning at 80% and at 100% of a budget. / Check totals and budgets from the Home Screen and the Lock Screen. Built: Written in Swift and SwiftUI and developed on Linux, without Xcode or a Mac. Card payments can be recorded by a Shortcuts automation: they are saved without opening the app and wait in a list to confirm.

**ExamsTrack.** Points: Spread study topics until the exam day, with a final review. / Follow your weighted average, your credits and your expected graduation mark. / See what a grade would change before you take the exam. Built: The iPhone and iPad app is written in Swift and SwiftUI and developed on Linux, without Xcode or a Mac. The Windows app uses Electron. They share one sync file, so your exams are the same on every device.

**Mesos.** Points: Play with the complete rules, from the terminal or with a graphical interface. / Run several games on one server. / Come back to a game after losing the connection. Built: A team project for the Software Engineering course at Politecnico di Milano, by Tommaso Piscaglia, Michele Polise, Zeno Pellizzari and Diego Polinelli. Clients connect to the server over sockets or RMI, and the graphical interface uses JavaFX.

**DashPrise.** Points: Follow company sites on a live map, take charge of alarms and resolve them. / Request and approve leave, with shared calendars. / Find shared devices in a 3D model of the office, or in an equivalent searchable list. Built: Written in Python with FastAPI. Pages are rendered on the server, and the status of the sites arrives live over WebSockets. Every role, from manager to field worker, sees its own view.

---

### Task 3: Pinboard and Mesos, the widgets without controls

**Files:**
- Create: `src/content/projects/{pinboard,mesos}.md`, `src/widgets/{pinboard,mesos}/{Widget.astro,theme.css}`, `src/widgets/pinboard/clock.ts`
- Test: `src/widgets/pinboard/clock.test.ts`, `tests/e2e/pinboard.spec.ts`

**Interfaces:**
- Produces: `clockFace(now: Date): { hourAngle: number; minuteAngle: number; label: string }` and `msToNextMinute(now: Date): number`.

- [ ] **Step 1: Write the failing unit tests**

```ts
test.each([
  ["2026-12-13T14:07:00Z", { hourAngle: 93.5, minuteAngle: 42, label: "15:07 in Milan" }],
  ["2026-07-01T10:00:00Z", { hourAngle: 0, minuteAngle: 0, label: "12:00 in Milan" }], // summer time
  ["2026-12-31T23:05:00Z", { hourAngle: 2.5, minuteAngle: 30, label: "00:05 in Milan" }], // midnight
])("reads %s in Milan", (instant, face) => { expect(clockFace(new Date(instant))).toEqual(face); });

test("waits for the next minute", () => {
  expect(msToNextMinute(new Date("2026-12-13T14:07:59.250Z"))).toBe(750);
  expect(msToNextMinute(new Date("2026-12-13T14:07:00.000Z"))).toBe(60_000);
});
```

- [ ] **Step 2: Run** `npm test`. Expected: FAIL, `clock.ts` missing.
- [ ] **Step 3: Implement `clock.ts`** with `Intl.DateTimeFormat`, time zone `Europe/Rome`, `hourCycle: "h23"`. **Run** `npm test`. Expected: PASS.

- [ ] **Step 4: Write the failing browser tests** in `pinboard.spec.ts`, with Playwright's `page.clock`

```ts
test("the clock moves with the minute", async ({ page }) => {
  await page.clock.install({ time: "2026-12-13T14:07:30Z" });
  await page.goto("/");
  await expect(page.getByRole("img", { name: "15:07 in Milan" })).toBeVisible();
  await page.clock.runFor(31_000);
  await expect(page.getByRole("img", { name: "15:08 in Milan" })).toBeVisible();
});

test("the clock is right again after a long pause", async ({ page }) => {
  await page.clock.install({ time: "2026-12-13T14:07:30Z" });
  await page.goto("/");
  // setHidden overrides document.hidden and sends "visibilitychange".
  await setHidden(page, true);
  await page.clock.pauseAt("2026-12-13T17:30:00Z");
  await expect(page.getByRole("img", { name: "15:07 in Milan" })).toBeVisible(); // it stopped
  await setHidden(page, false);
  await expect(page.getByRole("img", { name: "18:30 in Milan" })).toBeVisible();
});

test("widgets without controls open from anywhere", async ({ page }) => { /* click the center of the clock: URL is /projects/pinboard/; same for Mesos */ });
```

- [ ] **Step 5: Run** `npm run test:e2e -- pinboard`. Expected: FAIL.
- [ ] **Step 6: Build both widgets.** Pinboard: a round bone clock with no tile, `data-object` on the SVG, four marks, amber center, hands rotated through the SVG `transform` attribute, name under it on the wallpaper. The SVG is `role="img"` named "Clock" with hidden hands until the script sets the time; no live region. Its script stops its timer while the page is hidden and updates as soon as it is visible. `--surface` is lavender. Mesos: amber tile, an original drawing of two tents, hidden from screen readers.
- [ ] **Step 7: Run** `npm run check && npm run test:e2e`. Expected: PASS, `projects.spec.ts` included.
- [ ] **Step 8: Commit** `feat: add the Pinboard and Mesos widgets`

---

### Task 4: ExamsTrack

**Files:**
- Create: `src/content/projects/examstrack.md`, `src/widgets/examstrack/{Widget.astro,theme.css,mark.ts}`, `src/widgets/announce.ts`
- Test: `src/widgets/examstrack/mark.test.ts`, `src/widgets/announce.test.ts`, `tests/e2e/examstrack.spec.ts`

**Interfaces:**
- Produces: `projectedMark(grade: number): string`, one decimal. Sample: average 27, 72 credits, next exam 9 credits.
- Produces: `announceWhenSettled(region: { textContent: string | null }, delay = 600): (message: string) => void`. Task 5 uses it too.

- [ ] **Step 1: Write the failing unit tests**

```ts
test.each([[18, "95.3"], [24, "97.8"], [28, "99.4"], [30, "100.2"]])(
  "a %i leads to %s", (grade, mark) => { expect(projectedMark(grade)).toBe(mark); });

test("announces only the last message, after the pause", () => {
  vi.useFakeTimers();
  const region = { textContent: "" };
  const announce = announceWhenSettled(region);
  announce("98.1 out of 110"); vi.advanceTimersByTime(400);
  announce("97.8 out of 110"); vi.advanceTimersByTime(599);
  expect(region.textContent).toBe("");
  vi.advanceTimersByTime(1);
  expect(region.textContent).toBe("97.8 out of 110");
});
```

- [ ] **Step 2: Run** `npm test` (FAIL), implement both, **run** `npm test` (PASS).

- [ ] **Step 3: Write the failing browser tests** in `examstrack.spec.ts`, on the home and on `/projects/examstrack/`

```ts
const grade = page.getByRole("slider", { name: "If the next exam goes" });
await expect(widget).toContainText("Before the final project");
await expect(widget).toContainText("Sample data: average 27 over 72 credits");
await expect(widget).toContainText("99.4");
await grade.press("ArrowLeft"); // 27
await expect(widget).toContainText("99.0");
await expect(page.getByRole("status")).toHaveText("99.0 out of 110");
```

And: `"reads the slider again after a reload"`: set the slider to 30, reload, then the mark shown equals the slider's current value's mark, whatever the browser restored. And: `"missing the slider does not open a page"`: click 4px above the slider, between it and its label; the URL does not change.

- [ ] **Step 4: Run** `npm run test:e2e -- examstrack`. Expected: FAIL.
- [ ] **Step 5: Build the widget.** Ink tile; mark in ink on a lime highlight, large, followed by "out of 110". Native range 18 to 30, start 28, with `aria-describedby` on the sample data line; track 8px, unfilled part `#7c86a3`, fill lime through `--progress`, bone thumb 26px. WebKit and Firefox rules stay in separate blocks. The script draws from the slider's value when it starts and on `pageshow`. The slider has `data-needs-script`; `global.css` hides that attribute under `@media (scripting: none)`.
- [ ] **Step 6: Run** `npm run check && npm run test:e2e`. Expected: PASS.
- [ ] **Step 7: Commit** `feat: add the ExamsTrack widget`

---

### Task 5: Expenses

**Files:**
- Create: `src/content/projects/expenses.md`, `src/widgets/expenses/{Widget.astro,theme.css,receipt.ts}`
- Test: `src/widgets/expenses/receipt.test.ts`, `tests/e2e/expenses.spec.ts`

**Interfaces:**
- Consumes: `announceWhenSettled`.
- Produces: `type Item = { name: string; cents: number }`; `FIRST_ITEMS: Item[]`; `nextItem(count: number): Item`, where `count` is how many items there are; `receipt(items: Item[]): { earlier: number; lines: Item[]; total: string }`, with at most 4 lines; `euros(cents: number): string`.

- [ ] **Step 1: Write the failing unit tests**

```ts
test("starts with a coffee", () => {
  expect(receipt(FIRST_ITEMS)).toEqual({ earlier: 0, lines: [{ name: "Coffee", cents: 130 }], total: "€1.30" });
});
test("repeats coffee, train, book, lunch", () => {
  expect([1, 2, 3, 4].map((count) => nextItem(count))).toEqual([
    { name: "Train", cents: 640 }, { name: "Book", cents: 1800 },
    { name: "Lunch", cents: 750 }, { name: "Coffee", cents: 130 }]);
});
test("keeps four lines and counts the others", () => {
  const items = [...FIRST_ITEMS];
  while (items.length < 6) items.push(nextItem(items.length));
  const { earlier, lines, total } = receipt(items);
  expect([earlier, lines.length, total]).toEqual([2, 4, "€40.90"]);
});
test("writes large totals", () => { expect(euros(123450)).toBe("€1,234.50"); });
```

- [ ] **Step 2: Run** `npm test` (FAIL), implement with `Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" })`, **run** `npm test` (PASS).

- [ ] **Step 3: Write the failing browser tests**: one press on "Add item" shows `Train`, `€6.40` and total `€7.70`, and the status reads "Train, €6.40. Total €7.70"; after 200 presses at 320px the receipt shows four lines plus "197 earlier items", its height equals the height after 5 presses, and the page does not scroll sideways.

- [ ] **Step 4: Run** `npm run test:e2e -- expenses`. Expected: FAIL.
- [ ] **Step 5: Build the widget.** Mint paper with square corners and a zigzag bottom edge made with `clip-path`; the page's band has the same edge. Room for the "earlier items" line and four lines is reserved from the start, so nothing moves. A small "Sample data" line. "Add item" is ink with mint text and has `data-needs-script`. The script builds lines with text nodes, never HTML.
- [ ] **Step 6: Run** `npm run check && npm run test:e2e`. Expected: PASS.
- [ ] **Step 7: Commit** `feat: add the Expenses widget`

---

### Task 6: DashPrise, and the finished desktop

**Files:**
- Create: `src/content/projects/dashprise.md`, `src/widgets/dashprise/{Widget.astro,theme.css,alarm.ts}`
- Test: `src/widgets/dashprise/alarm.test.ts`, `tests/e2e/dashprise.spec.ts`, `tests/e2e/desktop.spec.ts`

**Interfaces:**
- Produces: `type AlarmState = "alarm" | "handled" | "healthy"`; `nextState(state: AlarmState): AlarmState`; `describe(state: AlarmState): { status: string; action: string }`.

- [ ] **Step 1: Write the failing unit tests**: the states go alarm, handled, healthy, alarm; the texts are "Alarm in Bologna" / "Take charge", "Being handled" / "Resolve", "All sites healthy" / "Raise an alarm".
- [ ] **Step 2: Run** `npm test` (FAIL), implement, **run** `npm test` (PASS).

- [ ] **Step 3: Write the failing browser tests.** `dashprise.spec.ts`: pressing the button three times goes through the three states and back; the focus stays on the button; the status is a live region; each state shows a different marker shape. `desktop.spec.ts`:

```ts
for (const [width, columns] of [[1280, 4], [400, 2]] as const) {
  test(`the desktop has no holes at ${width}px`, async ({ page }) => {
    // Add up the areas of the introduction and the widgets, each grown by half a gap on
    // every side: the sum equals the grid's content area grown the same way, within 1%.
  });
}
test("the page order is the reading order", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    ["PaperSieve", "Pinboard", "Expenses", "ExamsTrack", "Mesos", "DashPrise"]);
});
```

- [ ] **Step 4: Run** `npm run test:e2e -- dashprise desktop`. Expected: FAIL.
- [ ] **Step 5: Build the widget.** Blue tile, white map, three sites. Markers: a red triangle with an exclamation mark for the alarm, a larger amber circle with an ink outline while handled, a small green dot when healthy; all three are in the page and a `data-state` attribute shows one. A small "Simulated data" line. The button has `data-needs-script`.
- [ ] **Step 6: Run** `npm run check && npm run test:e2e`. Expected: PASS.
- [ ] **Step 7: Look** at the home at 1280, 768 and 320px, light and dark, and at the six pages at 1280 and 320px, light and dark. Compare the home with the approved preview. Fix what looks wrong before going on.
- [ ] **Step 8: Commit** `feat: add the DashPrise widget and complete the desktop`

---

### Task 7: The widget grows into its page

**Files:**
- Modify: `src/styles/global.css`, `src/layouts/Page.astro`, `src/pages/projects/[id].astro`
- Test: `tests/e2e/transition.spec.ts`

**Interfaces:**
- Consumes: `--shared`, `data-grows`, `data-object`, `firstPaint`.

- [ ] **Step 1: Write the failing tests.** An init script listens for `pagereveal`, waits for `viewTransition.ready` and records the pseudo-elements of `document.getAnimations()`.

```ts
for (const id of projects) {
  test(`${id} grows into its page and back`, async ({ page }) => {
    // From "/" to the page by clicking the name, then back with the "Home" link:
    // both times the record contains `::view-transition-group(project-${id})`.
  });
}
test("reduced motion gets an ordinary page change", async ({ page }) => {
  // With reducedMotion "reduce", `viewTransition` is null on arrival.
});
test("each name is used once per page", async ({ page }) => {
  // For every page: computed view-transition-name values other than "none" are unique.
});
```

- [ ] **Step 2: Run** `npm run test:e2e -- transition`. Expected: FAIL, no shared groups.

- [ ] **Step 3: Add the transition**

```css
@media (prefers-reduced-motion: no-preference) {
  @view-transition { navigation: auto; }
}
[data-grows="tile"], [data-grows="object"] [data-object] {
  view-transition-name: var(--shared);
  view-transition-class: project;
}
::view-transition-group(.project) { animation-duration: 320ms; overflow: clip; }
::view-transition-old(.project), ::view-transition-new(.project) {
  block-size: 100%; object-fit: cover; object-position: top left;
}
```

`[id].astro` passes `firstPaint="band"`, which `Page.astro` turns into `<link rel="expect" href="#band" blocking="render">`.

- [ ] **Step 4: Run** `npm run test:e2e`. Expected: PASS.
- [ ] **Step 5: Look** at the transition for each project in Chromium, frame by frame if needed. If the receipt or the clock looks stretched, adjust `object-fit` for that project only.
- [ ] **Step 6: Commit** `feat: grow widgets into their pages`

---

### Task 8: Everyone can use it

**Files:**
- Modify: whatever the tests find
- Test: `tests/e2e/accessibility.spec.ts`, `tests/e2e/without-script.spec.ts`

- [ ] **Step 1: Write the tests**

For every path in `pages`:
- axe with `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` finds nothing, in light and in dark mode.
- At 320px, and at 1280px with `html { font-size: 200% }` added through `page.addStyleTag` in a context with `bypassCSP`, the page does not scroll sideways and no element with text is cut (`scrollWidth > clientWidth`, inputs excluded).
- In a context with `hasTouch` and `isMobile` (Chromium), every link outside a sentence, button and input is at least 44 x 44px; a link that covers its widget counts as the widget.
- Pressing Tab reaches every link and control in page order, and each focused element has a visible outline whose color has a contrast of at least 3:1 with its surface.

On the home, with `forcedColors: "active"` (Chromium): every widget has a visible border and the slider has `appearance: auto`.

`without-script.spec.ts`, with `javaScriptEnabled: false`: the six names lead to their pages; the PaperSieve form works; slider, "Add item", "Take charge" and the clock hands are not visible; the mark `99.4`, the total `€1.30` and "Alarm in Bologna" are.

- [ ] **Step 2: Run** `npm run test:e2e -- accessibility without-script`. Expected: failures are possible here; each one is a finding. Fix the page, not the test.
- [ ] **Step 3: Run** `npm run check && npm run test:e2e`. Expected: PASS in three browsers.
- [ ] **Step 4: Commit** `test: check accessibility, reflow, forced colors and use without scripts` (fixes in their own `fix:` commits before it)

---

### Task 9: Ready to publish

**Files:**
- Create: `scripts/social-image.ts`, `scripts/check-links.ts`, `public/social.png`, `README.md`, `.github/workflows/site.yml`
- Modify: `package.json` (scripts `social-image`, `check:links`), `tests/e2e/shell.spec.ts`

- [ ] **Step 1: Write the failing test**: `/social.png` answers 200, is a PNG, measures 1296 x 680 as `og:image:width` and `og:image:height` say, and weighs less than 300 KB; `og:image:alt` is not empty.
- [ ] **Step 2: Run** `npm run test:e2e -- shell`. Expected: FAIL, 404.
- [ ] **Step 3: Write `social-image.ts`**: it serves the built site, opens the home in Chromium at 1296 x 680 in light mode with the clock set to 10:09 in Milan, and saves `public/social.png`. The whole desktop must fit. Run it and look at the image.
- [ ] **Step 4: Write `check-links.ts`**: it reads every external address from the built pages and fails on any answer other than 200 after redirects. LinkedIn is skipped, because it refuses automated requests; the script says so. It runs by hand, not on every push. Run it. Expected: all addresses answer.
- [ ] **Step 5: Write the workflow** from `../PaperSieve/.github/workflows/site.yml`: same jobs, versions and permissions, `dist` as the artifact.
- [ ] **Step 6: Write the README**: what the site is, the link, the commands, how to add a project (one content file, one widget folder, an optional screenshot), and why there are no `style` attributes.
- [ ] **Step 7: Run** `npm ci && npm run check && npm run test:e2e && npm audit`. Expected: everything passes, 0 vulnerabilities. Run Lighthouse on the home and on one project page, mobile. Expected: 100 for accessibility, best practices and SEO; investigate a performance score under 95.
- [ ] **Step 8: Commit** `ci: check every push and publish to GitHub Pages`

**Stop here.** Publishing needs Tommaso's yes: create the public repository `tommipisca/tommipisca.github.io`, push, and set Pages to GitHub Actions. After that, run the browser tests and `check:links` against the live site.
