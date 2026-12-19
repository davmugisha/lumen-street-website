// Checks every page: it has a title, and every local link points at a file that exists.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pages = ["index.html", "privacy.html", ...readdirSync(join(root, "work")).map((f) => `work/${f}`)];
let failures = 0;

for (const page of pages) {
  const html = readFileSync(join(root, page), "utf8");
  if (!/<title>[^<]+<\/title>/.test(html)) {
    console.error(`${page}: missing <title>`);
    failures++;
  }
  for (const [, href] of html.matchAll(/href="([^"#]+)(?:#[^"]*)?"/g)) {
    if (/^(https?:|mailto:|\/$)/.test(href)) continue;
    const target = join(root, dirname(page), href);
    if (!existsSync(target)) {
      console.error(`${page}: broken link ${href}`);
      failures++;
    }
  }
}

if (failures > 0) {
  console.error(`${failures} problem(s) found`);
  process.exit(1);
}
console.log(`ok: ${pages.length} pages checked`);
