import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

const HTML_SINK_MESSAGE = "Build the page with text nodes, never with HTML strings.";
const NO_STYLE_ATTRIBUTE =
  "The security policy blocks style attributes: use a class or a data attribute.";

export default defineConfig(
  globalIgnores(["dist/", ".astro/", "playwright-report/", "test-results/", ".superpowers/"]),
  js.configs.recommended,
  {
    files: ["**/*.{js,ts}"],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
      "@typescript-eslint/dot-notation": ["error", { allowIndexSignaturePropertyAccess: true }],
    },
  },
  astro.configs["flat/recommended"],
  astro.configs["flat/jsx-a11y-recommended"],
  {
    files: ["**/*.astro"],
    rules: {
      "astro/no-set-html-directive": "error",
      "no-restricted-syntax": [
        "error",
        { selector: 'JSXAttribute[name.name="style"]', message: NO_STYLE_ATTRIBUTE },
      ],
    },
  },
  {
    rules: {
      "no-restricted-properties": [
        "error",
        ...["innerHTML", "outerHTML", "insertAdjacentHTML", "setHTMLUnsafe"].map((property) => ({
          property,
          message: HTML_SINK_MESSAGE,
        })),
      ],
    },
  },
);
