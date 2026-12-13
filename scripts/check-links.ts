/**
 * Checks that every link to another site still answers. Run it by hand after
 * `npm run build`: other people's servers must not decide if a push is good.
 */
import { glob, readFile } from "node:fs/promises";

/** LinkedIn refuses automated requests, whether the page exists or not. */
const UNCHECKED = new Set(["www.linkedin.com"]);

const links = new Set<string>();
for await (const file of glob("dist/**/*.html")) {
  const html = await readFile(file, "utf8");
  for (const [, href] of html.matchAll(/<a\b[^>]*?\shref="(https?:[^"]+)"/g)) {
    if (href) links.add(href.replaceAll("&amp;", "&"));
  }
}
if (links.size === 0) throw new Error('No links found: run "npm run build" first');

async function check(link: string): Promise<boolean> {
  if (UNCHECKED.has(new URL(link).hostname)) {
    console.log(`skip  ${link}`);
    return true;
  }
  const result = await fetch(link, { signal: AbortSignal.timeout(20_000) }).then(
    ({ status }) => String(status),
    (error: unknown) => (error instanceof Error ? error.message : String(error)),
  );
  console.log(`${result}  ${link}`);
  return result === "200";
}

const answers = await Promise.all([...links].sort().map(check));
if (answers.includes(false)) process.exitCode = 1;
