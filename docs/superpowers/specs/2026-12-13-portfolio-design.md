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

Widgets on a flat wallpaper. It is a CSS grid, not a canvas: the order in the page is the reading order.

**Widgets take the shape of the thing they stand for.** A grid of equal rounded cards would look like any other site, so the clock is a bare round clock, Expenses is a tall receipt with a torn edge, and the name sits on the wallpaper with no card. Nothing has a shadow or a gradient. This is where the design is bold; everything else stays plain.

```
+-----------------+-----------------+
| Tommaso         | PaperSieve      |
| Piscaglia       +--------+--------+
| studies, links  | Pin-   | Expen- |
+-----------------+ board  | ses    |
| ExamsTrack      +--------+        |
|                 | Mesos  |        |
|                 +--------+--------+
|                 | DashPrise       |
+-----------------+-----------------+
```

| Widget | Cells (wide x tall) | What it does | Leads to |
| --- | --- | --- | --- |
| Introduction | 2 x 2 | The name (`h1`), "I build tools I'd use myself.", Politecnico di Milano with MSc 2026-2028, then Email, LinkedIn and GitHub as in the README | - |
| PaperSieve | 2 x 1 | A real search field: submitting opens PaperSieve with that search | `/projects/papersieve/` |
| Pinboard | 1 x 1 | A live analog clock with the time in Milan | `/projects/pinboard/` |
| Expenses | 1 x 2 | Adds sample purchases to a receipt, and the total follows | `/projects/expenses/` |
| ExamsTrack | 2 x 2 | "What if" slider: the next grade changes the average and the mark out of 110 | `/projects/examstrack/` |
| Mesos | 1 x 1 | An original drawing. No interaction | `/projects/mesos/` |
| DashPrise | 2 x 1 | A site raises an alarm: take charge, then resolve it | `/projects/dashprise/` |

- The introduction holds the studies and the contacts. Someone arriving from a CV finds them first, not at the end of the page.
- The sizes fill four columns by four rows with no holes. In two columns Expenses is 1 x 1 and Mesos 2 x 1, which leaves no holes either. The layout follows the width of the grid in `rem`, so it also adapts to larger text.
- Each project name is an `h2` and the link to the page. Widgets with no controls (Pinboard, Mesos) are clickable all over. In the others only the name is, so that missing the slider by a few pixels does not open a page. Nothing interactive is nested in a link.
- ExamsTrack sample: an average of 27 over 72 credits and a next exam worth 9 credits. New average = (27 x 72 + grade x 9) / 81; mark = average x 110 / 30. The label reads "Sample data". The app adds points for the final project, so the widget calls the result "before the final project".
- The slider is a native range input with its own track and thumb. Screen readers hear the new mark once, after the slider stops, not at every step.
- The clock exposes the time as text ("15:07 in Milan"). It moves once a minute, without announcing it, and stops while the page is hidden.
- DashPrise shows each state with words and a different shape, not only with color.
- Without JavaScript every widget, link and the PaperSieve form still work. The controls that need a script (slider, "Add item", "Take charge") and the clock hands are not shown, because a button that does nothing and a clock with the wrong time are worse than none.

## Project pages: the showcase

Address: `/projects/<name>/`. The prefix matters: GitHub serves a project's own site at `/<Repository>/`, so `/pinboard/` could clash with a future Pinboard site.

1. A full-width band in the project's color, with its name, one sentence and one main action.
2. Beside it, a screenshot when there is one. Until then, the widget from the home at a larger size, starting again from its sample data. PaperSieve has a screenshot from the start.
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
- A note under the main action says what a visitor should know first: ExamsTrack and Expenses are in Italian, and the Windows installers are not signed, so SmartScreen may warn about them.
- DashPrise states that its site status is simulated, as its README does.
- Mesos names the four authors and uses none of the board game's artwork, which belongs to its publisher.

## Look

The colors come from the projects themselves: the icons of Pinboard, ExamsTrack and Expenses, which already form a family, and the interfaces of PaperSieve and DashPrise. A widget and the band of its page share the same color.

| Name | Value | Use |
| --- | --- | --- |
| Lavender | `#9ba6ff` | Light wallpaper, Pinboard's band |
| Dusk | `#3f4785` | Dark wallpaper, page background in dark mode |
| Ink | `#101829` | Text, ExamsTrack |
| Bone | `#ece8dd` | Clock face, text on ink and dusk |
| Lime | `#c6f44e` | ExamsTrack highlighter |
| Mint | `#50e5a8` | Expenses |
| Deep teal | `#16404a` | PaperSieve |
| Blue | `#2f56d6` | DashPrise |
| Amber | `#ff9f0a` | Mesos, center of the clock, alarm being handled |

- **Dark mode uses dusk, not ink.** On an ink wallpaper the ExamsTrack widget would disappear (contrast 1:1) and PaperSieve nearly so (1.6:1). Dusk is the same lavender at night, and bone text on it has a contrast of 7:1.
- Project pages are white in light mode and dusk in dark mode.
- Text pairs, all measured: ink on lavender 7.8, mint 11, lime 13.9, amber 8.6; bone on ink 14.5, on dusk 7.0; white on teal 11.3, on blue 6.1. Nothing is written in amber, lime or mint on a light color.
- **One typeface: Familjen Grotesk**, served from the site. Its digits all have the same width, so the mark, the total and the grade do not shake while they change. A second sans serif next to it (Figtree in the first draft) was too similar to add anything. The name and the mark are set large, bold and tight; everything else stays at 1 to 1.25 rem.
- Sizes are in `rem` and text boxes have no fixed height. Targets are at least 24px, and 44px on touch screens. The focus ring takes the text color of the surface it is on, so it is visible on all of them.

### Motion

One signature motion: opening a project makes its widget grow into the band, with a cross-document view transition.

- It works in Chrome, Edge, Safari and, from version 162 (December 2026), Firefox. Older browsers change page normally, and so does anyone who prefers reduced motion.
- Each project has its own transition name, used once per page: a repeated name cancels the whole transition. For Pinboard the shared element is the clock, which grows inside the band.
- The project page waits for its band before the first paint, so the widget never grows into an empty page.
- Nothing else moves by itself, apart from the clock hands.

## Constraints

- WCAG 2.2 AA, keyboard use, 320px width, reduced motion and forced colors, as in PaperSieve.
- The site shares its browser storage with every `tommipisca.github.io/<Repository>/` site, PaperSieve included, so it stores nothing. A test checks this, because no policy can.
- No third-party scripts, styles or fonts. A content security policy with script hashes enforces it. GitHub Pages cannot send custom headers, so the policy is in the page: it cannot stop other sites from framing it, which is acceptable with no accounts or private data.
- Every page has a title, a description and a sharing image, because the address will be posted on LinkedIn and in a CV.
- A `404.html` page. GitHub also shows it for any `/<Repository>/` address with no site, so it links to the home and to the projects.
- Code, comments and interface in English.

## Checks and deployment

- Unit tests for the widget logic; browser tests in Chromium, Firefox and WebKit with automated accessibility checks, including a run without JavaScript, one in forced colors and one at 320px.
- Screenshots of the home and of each project page in light and dark mode are looked at before publishing.
- A test fails if a project has no page, widget or main action.
- GitHub Actions checks every push and publishes `main` to GitHub Pages.
- Repository: `tommipisca/tommipisca.github.io`, public, MIT. Creating it, pushing and turning Pages on need Tommaso's go-ahead.

## After the first version

- Screenshots, one project at a time: they replace the enlarged widget.
- A link to the portfolio from the profile README, which needs a small change in its generator.
- Draggable widgets.

## Left to the builder

Widget illustrations, spacing and final copy, within the rules above.
