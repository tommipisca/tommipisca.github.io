import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  site: "https://tommipisca.github.io",
  trailingSlash: "always",
  // The highlighter writes style attributes, which the security policy blocks.
  markdown: { syntaxHighlight: false },
  security: {
    // GitHub Pages sends no custom headers, so Astro writes the policy in each page.
    csp: {
      directives: [
        "default-src 'none'",
        "img-src 'self'",
        "font-src 'self'",
        "base-uri 'none'",
        "form-action 'self'",
      ],
    },
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Familjen Grotesk",
      cssVariable: "--font",
      fallbacks: ["sans-serif"],
      options: {
        variants: [
          {
            src: [
              "@fontsource-variable/familjen-grotesk/files/familjen-grotesk-latin-wght-normal.woff2",
            ],
            weight: "400 700",
            style: "normal",
          },
        ],
      },
    },
  ],
});
