/**
 * Photographs the home page for public/social.png, the picture that other sites
 * show next to a link. Run it after `npm run build`, when the home changes.
 */
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const PORT = "4322";
const SITE = `http://localhost:${PORT}/`;
const SIZE = { width: 1536, height: 804 };

const astro = fileURLToPath(new URL("../node_modules/astro/bin/astro.mjs", import.meta.url));
const image = fileURLToPath(new URL("../public/social.png", import.meta.url));

async function waitForSite() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const answer = await fetch(SITE).catch(() => null);
    if (answer?.ok) return;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`${SITE} does not answer: run "npm run build" first`);
}

const server = spawn(process.execPath, [astro, "preview", "--port", PORT], { stdio: "ignore" });
try {
  await waitForSite();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: SIZE, colorScheme: "light" });
  await page.clock.setFixedTime("2026-12-13T09:09:00Z"); // 10:09 in Milan
  await page.goto(SITE);
  await page.evaluate(() => document.fonts.ready);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  if (height > SIZE.height) {
    throw new Error(`The desktop is ${height}px high and does not fit ${SIZE.height}px`);
  }
  await page.screenshot({ path: image });
  await browser.close();
  console.log(`Saved ${image}`);
} finally {
  server.kill();
}
