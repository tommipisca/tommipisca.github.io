# tommipisca.github.io

My portfolio: a desktop of working widgets, one for each project. Open it at
[tommipisca.github.io](https://tommipisca.github.io).

![The home page: a search field, a clock, a receipt, a graduation mark, two tents and a map](public/social.png)

Every widget does one small thing its project does: PaperSieve really searches, the clock tells the
time in Milan, the slider moves the graduation mark. Opening a project makes its widget grow into
the page.

It is a static site made with [Astro](https://astro.build). It sets no cookies, stores nothing and
loads nothing from other sites.

## Commands

You need the Node version in [.nvmrc](.nvmrc).

| Command                | What it does                                                     |
| ---------------------- | ---------------------------------------------------------------- |
| `npm ci`               | Installs the exact dependencies                                  |
| `npm run dev`          | Serves the site while you work on it                             |
| `npm run check`        | Formatting, lint, types, unit tests and build                    |
| `npm run test:e2e`     | Browser tests (first `npx playwright install`)                   |
| `npm run check:links`  | Checks the links to other sites, after a build                   |
| `npm run social-image` | Takes a new picture of the home for link previews, after a build |

Every push to `main` that passes the checks is published to GitHub Pages.

## Add a project

1. Write `src/content/projects/<id>.md`. The fields are described in
   [src/content.config.ts](src/content.config.ts); the text below them goes under "How it's built".
2. Add `src/widgets/<id>/Widget.astro`, with a `name` slot for the project's name, and
   `src/widgets/<id>/theme.css` with its colors.
3. For a screenshot on the project page, put the image next to the Markdown file and name it under
   `screenshot`. Without one, the page shows the widget.

The home, the project page and the tour from one project to the next pick it up from there, and so do
the tests that every project must pass. A project without a widget stops the build.

Two things need a decision of yours:

- **The desktop.** It must have no holes, and the tests say when it does. One more project needs the
  right `size`, and sometimes a different `size` for another one. If it adds a row, also change the
  window height in "the whole desktop fits a laptop window", in
  [tests/e2e/desktop.spec.ts](tests/e2e/desktop.spec.ts).
- **The widget's own tests.** Add them in `tests/e2e/<id>.spec.ts`. If a project gets a screenshot,
  its widget leaves the project page: take that page out of its tests.

## No `style` attributes

The site has a strict Content Security Policy, written at build time by Astro, that blocks `style`
attributes and unknown scripts. Put styles in a component's `<style>` or in a stylesheet. The linter
and the browser tests reject the rest.

## License

[MIT](LICENSE). The font is [Familjen Grotesk](https://github.com/Familjen/Familjen-Grotesk), under
the SIL Open Font License.
