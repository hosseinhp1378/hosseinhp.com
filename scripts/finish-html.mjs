#!/usr/bin/env node
// finish-html.mjs: runs after `next build` and write-twins (postbuild), on the
// pages in out/. Two jobs the export can't do itself:
//
// 1. The 404 page gets the font preloads every other page has. The export
//    leaves them off that page, though Next's font manifest lists them for it.
// 2. Every page gets a <meta> Content-Security-Policy whose script-src lists
//    the sha256 of each inline script on that page. The header in _headers
//    keeps 'unsafe-inline' (a <meta> can't carry frame-ancestors, and a header
//    line stops at 2,000 characters, which the home page's list passes); a
//    browser enforces both policies, so only these scripts run. The hashes
//    change with every build, since each page's RSC payload carries the build
//    ID, so they're always written here, never by hand.
//
// Running it twice changes nothing. Exit codes: 0 done, 2 the script could not run.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = "out";
if (!existsSync(OUT)) {
  console.error("finish-html: out/ not found; run `next build` first");
  process.exit(2);
}
const CHARSET = '<meta charSet="utf-8"/>';
const pages = readdirSync(OUT, { recursive: true })
  .map(String)
  .filter((f) => f.endsWith(".html"));

// 1. The fonts, as the home page preloads them.
const fontLinks = (html) => html.match(/<link rel="preload"[^>]*as="font"[^>]*\/>/g) ?? [];
const fonts = fontLinks(readFileSync(join(OUT, "index.html"), "utf8"));
let preloaded = 0;
for (const page of ["404.html", "_not-found.html"]) {
  const file = join(OUT, page);
  if (!existsSync(file)) continue;
  const html = readFileSync(file, "utf8");
  if (fontLinks(html).length || !html.includes(CHARSET)) continue;
  writeFileSync(file, html.replace(CHARSET, CHARSET + fonts.join("")));
  preloaded++;
}

// 2. The policy, before every inline script (the first one is in <body>).
let policies = 0;
for (const page of pages) {
  const file = join(OUT, page);
  const html = readFileSync(file, "utf8");
  if (html.includes('http-equiv="Content-Security-Policy"')) continue;
  if (!html.includes(CHARSET)) {
    console.error(`finish-html: ${page} has no charset <meta> to put the policy after`);
    process.exit(2);
  }
  const hashes = new Set();
  for (const [, attrs = "", body] of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    // scripts with a src come from 'self'; JSON and JSON-LD never run
    if (/\ssrc=/.test(attrs) || /type="application\/(ld\+)?json"/.test(attrs)) continue;
    hashes.add(`'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`);
  }
  const meta = `<meta http-equiv="Content-Security-Policy" content="script-src 'self' 'unsafe-inline' ${[...hashes].join(" ")}"/>`;
  writeFileSync(file, html.replace(CHARSET, CHARSET + meta));
  policies++;
}

console.log(`finish-html: fonts preloaded on ${preloaded} 404 page(s); a script policy on ${policies} of ${pages.length} pages`);
