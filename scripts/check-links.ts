import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

// Tracked files and new ones, but nothing that git ignores. The 2025 book stays as it was.
const files = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard", "*.md"],
  { cwd: root, encoding: "utf8" },
)
  .split("\n")
  .filter((file) => file && !file.startsWith("book/") && existsSync(resolve(root, file)));

const readProse = (path: string) => readFileSync(path, "utf8").replace(/^```.*?^```/gms, "");

/** The id that GitHub gives to a heading. */
const slug = (heading: string) =>
  heading
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .trim()
    .replaceAll(" ", "-");

const headings = (path: string) =>
  [...readProse(path).matchAll(/^#+ (.+)$/gm)].map(([, heading = ""]) => slug(heading));

const broken: string[] = [];
let checked = 0;

for (const file of files) {
  const path = resolve(root, file);
  for (const [, target = ""] of readProse(path).matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^[a-z]+:/.test(target)) continue;
    checked += 1;
    const [link = "", anchor] = target.split("#");
    const destination = link ? resolve(dirname(path), decodeURIComponent(link)) : path;
    const exists = existsSync(destination);
    const canCheckHeading = exists && anchor && destination.endsWith(".md");
    if (!exists || (canCheckHeading && !headings(destination).includes(anchor))) {
      broken.push(`${file}: ${target}`);
    }
  }
}

if (checked === 0) broken.push("no links found, so this script is looking in the wrong place");
for (const problem of broken) console.error(`BROKEN  ${problem}`);
console.log(`${checked} relative links in ${files.length} files, ${broken.length} broken.`);
process.exit(broken.length > 0 ? 1 : 0);
