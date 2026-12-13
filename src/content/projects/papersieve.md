---
name: PaperSieve
order: 1
size: medium
sentence: Search arXiv papers, keep the ones worth reading and let the rest go.
action:
  label: Open the site
  href: https://tommipisca.github.io/PaperSieve/
points:
  - Search by keyword, author or both, and narrow the results to one field.
  - Judge each paper from its abstract, with your words highlighted.
  - Export what you kept as a .bib file for Zotero, Mendeley or LaTeX.
repository: https://github.com/tommipisca/PaperSieve
screenshot:
  src: ./papersieve.png
  alt: 'Search results for "attention is all you need": two papers are kept, one is let go, and a row of dots shows the state of each result'
---

A static site in TypeScript, with no framework and no server. The browser talks straight to OpenAlex, which finds the papers, and what you keep stays in your browser. It is tested for accessibility in Chromium, Firefox and WebKit.
