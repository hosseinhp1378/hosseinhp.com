#!/usr/bin/env node
// check-jsonld.mjs: the CONSTRAINTS.md floor rule "The JSON-LD states only
// what the page shows", checked on the static export. Every JSON-LD block in
// out/**/*.html must parse, and each value must be on its page:
//   - a text value in the visible text, or in the page's title or meta
//     description (ignoring case and spacing);
//   - a URL as the page's canonical or og:image, or as a link on the page.
// @context, @type and @id are vocabulary, not claims. addressCountry is an ISO
// code for the country the location line shows, whose locality is checked.
// Run after `npm run build`. Exit codes: 0 all found, 1 values missing, 2 the check could not run.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const OUT = "out";
if (!existsSync(OUT)) {
  console.error("check-jsonld: out/ not found; run `npm run build` first");
  process.exit(2);
}
const { SITE_URL } = await import(new URL("../src/lib/site-url.ts", import.meta.url));
const SKIP = new Set(["@context", "@type", "@id", "addressCountry"]);

const pages = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".html")) pages.push(p);
  }
};
walk(OUT);

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) =>
  s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) =>
    e[0] === "#" ? String.fromCodePoint(Number(e[1] === "x" || e[1] === "X" ? `0${e.slice(1)}` : e.slice(1))) : (ENTITIES[e] ?? m),
  );
const squash = (s) => decode(s).replace(/\s+/g, " ").trim().toLowerCase();
const normUrl = (u) => {
  try {
    return new URL(decode(u), SITE_URL).href.replace(/\/$/, "");
  } catch {
    return decode(u);
  }
};
const attr = (html, re) => [...html.matchAll(re)].map((m) => m[1]);

let blocks = 0;
let values = 0;
const missing = [];
const invalid = [];

for (const page of pages) {
  const html = readFileSync(page, "utf8");
  const found = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!found.length) continue;

  const head = /<head>([\s\S]*?)<\/head>/.exec(html)?.[1] ?? "";
  const body = /<body[^>]*>([\s\S]*)<\/body>/.exec(html)?.[1] ?? "";
  const visible = squash(
    body
      .replace(/<(script|style|template|title|desc)\b[\s\S]*?<\/\1>/g, " ")
      .replace(/<[^>]+>/g, " "),
  );
  const headText = squash(
    [...attr(head, /<title>([^<]*)<\/title>/g), ...attr(head, /<meta name="description" content="([^"]*)"/g)].join(" "),
  );
  const urls = new Set(
    [
      ...attr(head, /<link rel="canonical" href="([^"]*)"/g),
      ...attr(head, /<meta property="og:image" content="([^"]*)"/g),
      ...attr(body, /\shref="([^"]*)"/g),
    ].map(normUrl),
  );

  const check = (value, path) => {
    values++;
    const isUrl = /^(https?:|mailto:)/.test(value);
    const ok = isUrl ? urls.has(normUrl(value)) : visible.includes(squash(value)) || headText.includes(squash(value));
    if (!ok) missing.push(`${relative(OUT, page)}: ${path} = ${JSON.stringify(value)}`);
  };
  const visit = (node, path) => {
    if (typeof node === "string") check(node, path);
    else if (Array.isArray(node)) node.forEach((n, i) => visit(n, `${path}[${i}]`));
    else if (node && typeof node === "object") {
      for (const [k, v] of Object.entries(node)) if (!SKIP.has(k)) visit(v, path ? `${path}.${k}` : k);
    }
  };

  for (const [, json] of found) {
    blocks++;
    try {
      visit(JSON.parse(json), "");
    } catch (e) {
      invalid.push(`${relative(OUT, page)}: ${e.message}`);
    }
  }
}

if (blocks === 0) {
  console.error("check-jsonld: no JSON-LD found in out/");
  process.exit(2);
}
if (!missing.length && !invalid.length) {
  console.log(`check-jsonld: clean (${values} values in ${blocks} blocks, all on their pages)`);
  process.exit(0);
}
for (const i of invalid) console.error(`  [invalid-json] ${i}`);
for (const m of missing) console.error(`  [not-on-page] ${m}`);
console.error(`check-jsonld: ${invalid.length} invalid block(s), ${missing.length} of ${values} values not on their page`);
process.exit(1);
