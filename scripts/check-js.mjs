#!/usr/bin/env node
// check-js.mjs: the initial-JS and world budgets from CONSTRAINTS.md. For every
// page in out/, sums the gzip size of the scripts its HTML loads up front
// (noModule polyfills excluded, since modern browsers skip them). Chunks loaded
// later through import() (the world: its renderer, model and play) aren't in
// the HTML, so they don't count there; together they have their own budget.
// Exit codes: 0 within budget, 1 over budget, 2 the check could not run.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { gzipSync } from "node:zlib";

const OUT = "out";
const BUDGET_KB = 100;
// Exception W1 in CONSTRAINTS.md: while the framework alone exceeds the budget,
// the limit is the framework floor plus at most this much of our own code.
// "Our code" is every initial chunk that holds one of our client components,
// counted whole, read from the client-reference manifests in .next/. That
// errs strict: framework code Turbopack puts in the same chunk counts as ours.
const OWN_CODE_KB = 15;
// The world chunks, set from the Phase 3 spike (158.8 KB measured): every chunk
// that no page loads up front, counted together. That errs strict too.
const WORLD_KB = 200;
const MANIFESTS = join(".next", "server", "app");

if (!existsSync(OUT) || !existsSync(MANIFESTS)) {
  console.error("check-js: out/ or .next/ not found; run `npm run build` first");
  process.exit(2);
}

// Chunks holding any module from src/, across every route's manifest.
const ownChunks = new Set();
globalThis.self = globalThis;
for (const f of readdirSync(MANIFESTS, { recursive: true }).map(String)) {
  if (!f.endsWith("_client-reference-manifest.js")) continue;
  globalThis.__RSC_MANIFEST = {};
  new Function(readFileSync(join(MANIFESTS, f), "utf8"))();
  for (const route of Object.values(globalThis.__RSC_MANIFEST)) {
    for (const [key, mod] of Object.entries(route.clientModules ?? {})) {
      if (key.startsWith("[project]/src/")) mod.chunks.forEach((c) => ownChunks.add(c));
    }
  }
}

const pages = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".html")) pages.push(p);
  }
};
walk(OUT);

const gz = new Map();
const sizeOf = (src) => {
  if (!gz.has(src)) {
    const file = join(OUT, src.replace(/^\//, "").split("?")[0]);
    gz.set(src, existsSync(file) ? gzipSync(readFileSync(file)).length : 0);
  }
  return gz.get(src);
};

let worst = 0;
let worstOwn = 0;
let floor = 0;
const initial = new Set();
const skipped = new Set();
for (const page of pages) {
  const html = readFileSync(page, "utf8");
  // noModule scripts are polyfills that modern browsers never download.
  const tags = [...html.matchAll(/<script([^>]*)>/g)];
  tags.filter((m) => /\bnomodule\b/i.test(m[1])).forEach((m) => skipped.add(/src="([^"]+)"/.exec(m[1])?.[1]));
  const srcs = tags
    .filter((m) => !/\bnomodule\b/i.test(m[1]))
    .map((m) => /src="([^"]+)"/.exec(m[1])?.[1])
    .filter(Boolean);
  srcs.forEach((s) => initial.add(s));
  const total = srcs.reduce((n, s) => n + sizeOf(s), 0) / 1024;
  const own = srcs.filter((s) => ownChunks.has(s)).reduce((n, s) => n + sizeOf(s), 0) / 1024;
  if (total > worst) [worst, worstOwn, floor] = [total, own, total - own];
  console.log(`${total.toFixed(1).padStart(6)} KB gz  ${relative(OUT, page)} (${srcs.length} scripts, ours ${own.toFixed(1)} KB)`);
}

const chunks = join(OUT, "_next", "static", "chunks");
const lazy = existsSync(chunks)
  ? readdirSync(chunks, { recursive: true })
      .map(String)
      .filter((f) => f.endsWith(".js") && !initial.has(`/_next/static/chunks/${f}`) && !skipped.has(`/_next/static/chunks/${f}`))
      .map((f) => ({ f, kb: gzipSync(readFileSync(join(chunks, f))).length / 1024 }))
      .filter((c) => statSync(join(chunks, c.f)).isFile())
      .sort((a, b) => b.kb - a.kb)
  : [];
const lazyKb = lazy.reduce((s, c) => s + c.kb, 0);
if (lazy.length) {
  console.log("\nLoaded later (the world's budget, not the initial one):");
  for (const c of lazy.slice(0, 6)) console.log(`${c.kb.toFixed(1).padStart(6)} KB gz  ${c.f}`);
  console.log(`${lazyKb.toFixed(1).padStart(6)} KB gz  in all (limit ${WORLD_KB} KB)`);
}

if (ownChunks.size === 0) {
  console.error("check-js: no client-reference manifests list our components; the split can't be trusted");
  process.exit(2);
}
const limit = floor > BUDGET_KB ? floor + OWN_CODE_KB : BUDGET_KB;
console.log(`\nWorst page: ${worst.toFixed(1)} KB gz of initial JS. Framework floor ${floor.toFixed(1)} KB, our code ${worstOwn.toFixed(1)} KB.`);
console.log(`Limit: ${limit.toFixed(1)} KB${floor > BUDGET_KB ? ` (exception W1: floor + ${OWN_CODE_KB} KB)` : ""}`);
process.exit(worst > limit || lazyKb > WORLD_KB ? 1 : 0);
