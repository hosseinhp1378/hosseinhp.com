#!/usr/bin/env node
// check-twins.mjs: runs on the built export. Each Markdown twin (out/**/*.md)
// may say only what its page shows: every line's words, in order, must appear
// in the page's text. Punctuation and Markdown don't count, so "**Mobile:**
// Flutter" matches a page's "Mobile" term and "Flutter" description. The
// footer under "---" (whose page it is, and its address) isn't checked.
// Exit codes: 0 clean, 1 a twin says something its page doesn't, 2 couldn't run.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const OUT = "out";
if (!existsSync(OUT)) {
  console.error("check-twins: out/ not found; run `npm run build` first");
  process.exit(2);
}

const twins = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? twins(join(dir, d.name)) : d.name.endsWith(".md") ? [join(dir, d.name)] : [],
  );

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
    e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e.toLowerCase()] ?? m),
  );
// Words only: lower case, anything that isn't a letter or a digit is a space.
const words = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** The page's text as a reader gets it: visible text and labels, in order. */
const pageText = (html) => {
  const body = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    // a label stands where its element is (a list named "Links")
    .replace(/<[^>]*\saria-label="([^"]*)"[^>]*>/gi, " $1 ")
    .replace(/<[^>]+>/g, " ");
  return words(decode(body));
};

/** A twin line's words: headings, list marks (bullets and numbers) and emphasis gone, links read as their labels. */
const lineText = (line) =>
  words(
    line
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/^#+\s*/, "")
      .replace(/^([-*]|\d+\.)\s+/, "")
      .replace(/\*\*/g, ""),
  );

let failures = 0;
let checked = 0;
for (const md of twins(OUT)) {
  const html = md.replace(/\.md$/, ".html");
  if (!existsSync(html)) {
    console.error(`check-twins: ${relative(OUT, md)} has no page (${relative(OUT, html)})`);
    failures++;
    continue;
  }
  const page = pageText(readFileSync(html, "utf8"));
  const lines = readFileSync(md, "utf8").split("\n");
  const end = lines.indexOf("---");
  for (const [i, line] of (end >= 0 ? lines.slice(0, end) : lines).entries()) {
    const text = lineText(line);
    if (!text) continue;
    checked++;
    if (!` ${page} `.includes(` ${text} `)) {
      console.error(`  ${relative(OUT, md)}:${i + 1}: not on its page: ${line.slice(0, 100)}`);
      failures++;
    }
  }
}

if (failures) {
  console.error(`check-twins: ${failures} line(s) say more than their page`);
  process.exit(1);
}
console.log(`check-twins: clean (${checked} lines, each on its page)`);
