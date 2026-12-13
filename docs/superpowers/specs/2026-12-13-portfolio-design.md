# Portfolio: design

A public portfolio at `https://tommipisca.github.io`, with the same purpose as the GitHub profile README: show who Tommaso Piscaglia is and what they build. It also has to work for people who are not on GitHub, for example from a CV or LinkedIn.

## Goals

- A visitor understands within seconds that Tommaso builds tools for web, desktop and mobile, and can try something at once.
- Every project can be opened, downloaded or read from its own page.
- Adding a project means adding one content file, one widget and, when available, screenshots.

## Non-goals

- Blog, contact form, analytics, accounts or any server.
- Draggable widgets. They fit the idea and can come later, but the first version must work without them.
- Italian version. The interface is in English, like the README and PaperSieve.

## What would make it fail

- A visitor has to play with it to find the projects. Every widget shows its project name and leads to its page.
- It shows invented facts. Sample data is labelled as such, and no real grades or expenses appear.

## Approaches

**Look.** Four styles were compared: a desktop of widgets (A), a highlighted text index (B), an arcade path (C) and full-width showcases (D). Chosen: A for the home and D for the project pages. The desktop is hard to confuse with other portfolios and reflects Pinboard; the showcase gives each project the room the widgets do not have.

**Build.**

| Option | For | Against |
| --- | --- | --- |
| Astro (chosen) | One template for all project pages, content in Markdown, pages are plain HTML, JavaScript only for the widgets that need it | A tool PaperSieve does not use |
| Vite and TypeScript, as in PaperSieve | Already known | Six nearly equal HTML pages to keep in step by hand, or a home-made template system |
| Jekyll, built into GitHub Pages | No workflow needed | Ruby, dated tooling, weak support for typed code and tests |

## Home: the desktop

A grid of rounded widgets on a flat wallpaper. It is a CSS grid, not a canvas: the order in the page is the reading order, and on a phone the same widgets stack in two columns, then one.

| Widget | Size | What it does | Leads to |
| --- | --- | --- | --- |
| Name | medium | "Tommaso Piscaglia. I build tools I'd use myself." This is the `h1` | - |
| PaperSieve | medium | A real search field: submitting opens PaperSieve with that search | `/projects/papersieve/` |
| Pinboard | small | A live analog clock with the time in Milan | `/projects/pinboard/` |
| ExamsTrack | medium | "What if" slider: the next grade changes the average and the mark out of 110 | `/projects/examstrack/` |
| Expenses | small | Adds sample purchases to a receipt, and the total follows | `/projects/expenses/` |
| DashPrise | medium | A site raises an alarm: take charge, then resolve it | `/projects/dashprise/` |
| Mesos | small | An original drawing. No interaction | `/projects/mesos/` |
| About | medium | Politecnico di Milano, BSc 2023-2026, MSc 2026-2028, based in Italy | - |
| Contact | medium | Email, LinkedIn and GitHub, the same links as the README | - |

- The project name is the link to the page. Controls inside a widget are separate from it, so nothing interactive is nested in a link.
- ExamsTrack sample: an average of 27 over 72 credits and a next exam worth 9 credits. New average = (27 x 72 + grade x 9) / 81; mark = average x 110 / 30. The label reads "Sample data". The app adds points for the final project, so the widget calls the result "before the final project".
- Without JavaScript the home still shows every widget in its initial state, with working links. The PaperSieve field is an ordinary form.

## Project pages: the showcase

Address: `/projects/<name>/`. The prefix matters: GitHub serves a project's own site at `/<Repository>/`, so `/pinboard/` could clash with a future Pinboard site.

1. A full-width band in the project's color, with its name, one sentence and one main action.
2. Beside it, a screenshot when there is one. Until then, the widget from the home at a larger size.
3. What it does: three short points.
4. How it is built, including the one thing worth telling.
5. Links to the source and to the next project.

| Project | Main action | Worth telling |
| --- | --- | --- |
| PaperSieve | Open the site | A static site that talks straight to OpenAlex, tested for accessibility in three browsers |
| Pinboard | Download for Windows (latest release) | Widgets that sit above the desktop and below every window, even with Show desktop |
| ExamsTrack | Download for Windows (latest release) | iPhone, iPad and Windows share one sync file; the iOS app is developed on Linux |
| Expenses | View the source | An iOS app built without a Mac, with card payments recorded through a Shortcuts automation |
| DashPrise | View the source | Live site status over WebSockets and a 3D office with an equivalent searchable list |
| Mesos | View the source | Team project of four for the Software Engineering course: clients connect over sockets or RMI |

- Download links point to `releases/latest`, so they never go stale. No version numbers in the text.
- DashPrise states that its site status is simulated, as its README does.
- Mesos names the four authors and uses none of the board game's artwork, which belongs to its publisher.

## Look

The colors come from the icons of Pinboard, ExamsTrack and Expenses, which already form a family.

| Name | Value | Use |
| --- | --- | --- |
| Ink | `#101829` | Text, dark widgets, dark wallpaper |
| Lavender | `#9ba6ff` | Light wallpaper, Pinboard |
| Bone | `#ece8dd` | Clock, receipt |
| Mint | `#50e5a8` | Expenses |
| Lime | `#c6f44e` | ExamsTrack highlighter |
| Deep teal | `#16404a` | PaperSieve, its own color |
| Amber | `#ff9f0a` | Small accents: clock center, alarms |

- The wallpaper is lavender in light mode and ink in dark mode, following the system.
- Headings in Familjen Grotesk, everything else in Figtree, both served from the site.
- One signature motion: opening a project makes its widget grow into the band, with a cross-document view transition. Browsers without it, and people who prefer reduced motion, get an ordinary page change.

## Constraints

- WCAG 2.2 AA, keyboard use, 320px width, reduced motion and forced colors, as in PaperSieve.
- The site shares its browser storage with every `tommipisca.github.io/<Repository>/` site, PaperSieve included. It stores nothing and loads no third-party script. A content security policy enforces this.
- Code, comments and interface in English.

## Checks and deployment

- Unit tests for the widget logic; browser tests in Chromium, Firefox and WebKit with automated accessibility checks, including a run without JavaScript.
- A test fails if a project has no page, widget or main action.
- GitHub Actions checks every push and publishes `main` to GitHub Pages.
- Repository: `tommipisca/tommipisca.github.io`, public, MIT. Creating it, pushing and turning Pages on need Tommaso's go-ahead.

## After the first version

- Screenshots, one project at a time: they replace the enlarged widget.
- A link to the portfolio from the profile README, which needs a small change in its generator.
- Draggable widgets.

## Left to the builder

Exact grid positions, widget illustrations, spacing and final copy, within the rules above.
