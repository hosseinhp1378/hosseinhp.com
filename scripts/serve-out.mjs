#!/usr/bin/env node
// Serves the static export in out/ the way the production host will: clean
// URLs map to .html files, unknown paths get 404.html with a real 404, text is
// gzipped (Cloudflare compresses text, so uncompressed local numbers would
// overstate transfer time), and out/_headers adds its headers, so the browser
// suite runs under the site's real Content-Security-Policy.
// usage: node scripts/serve-out.mjs   (PORT defaults to 4173)
import { existsSync, readFileSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { gzipSync } from "node:zlib";

const ROOT = "out";
const PORT = Number(process.env.PORT ?? 4173);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".pdf": "application/pdf",
  ".xml": "application/xml",
  ".md": "text/markdown; charset=utf-8",
};

const COMPRESSIBLE = new Set([".html", ".js", ".css", ".txt", ".json", ".svg", ".xml", ".md"]);

// out/_headers in Cloudflare's format: a path rule (with * and :name), then
// two-space header lines, and "! Name" to drop a header another rule set.
// Rules for a host (https://...) are the host's own, so they're skipped here.
const pathRe = (pattern) =>
  new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/:[a-z]+/gi, "[^/]+")}$`);
const RULES = [];
if (existsSync(join(ROOT, "_headers"))) {
  let rule = null;
  for (const line of readFileSync(join(ROOT, "_headers"), "utf8").split("\n")) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      rule = line.startsWith("/") ? { re: pathRe(line.trim()), set: [], drop: [] } : null;
      if (rule) RULES.push(rule);
    } else if (rule) {
      const t = line.trim();
      if (t.startsWith("!")) rule.drop.push(t.slice(1).trim().toLowerCase());
      else rule.set.push([t.slice(0, t.indexOf(":")).trim().toLowerCase(), t.slice(t.indexOf(":") + 1).trim()]);
    }
  }
}
const headersFor = (path) => {
  const set = new Map();
  const drop = new Set();
  for (const r of RULES.filter((r) => r.re.test(path))) {
    for (const [k, v] of r.set) set.set(k, set.has(k) ? `${set.get(k)}, ${v}` : v);
    for (const k of r.drop) drop.add(k);
  }
  for (const k of drop) set.delete(k);
  return Object.fromEntries(set);
};

function send(req, res, status, file, body) {
  const path = new URL(req.url ?? "/", "http://localhost").pathname;
  const headers = { "content-type": TYPES[extname(file)] ?? "application/octet-stream", vary: "accept-encoding", ...headersFor(path) };
  if (COMPRESSIBLE.has(extname(file)) && /\bgzip\b/.test(req.headers["accept-encoding"] ?? "")) {
    headers["content-encoding"] = "gzip";
    body = gzipSync(body);
  }
  res.writeHead(status, headers);
  res.end(body);
}

const isFile = async (p) => {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
};

createServer(async (req, res) => {
  let path;
  try {
    path = normalize(decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname));
  } catch {
    // a malformed address: a bad request, not a crash that ends the test run
    res.writeHead(400);
    res.end();
    return;
  }
  for (const file of [join(ROOT, path), join(ROOT, `${path}.html`), join(ROOT, path, "index.html")]) {
    if (await isFile(file)) {
      send(req, res, 200, file, await readFile(file));
      return;
    }
  }
  const notFound = join(ROOT, "404.html");
  send(req, res, 404, notFound, await readFile(notFound));
}).listen(PORT, () => console.log(`serving ${ROOT}/ on http://localhost:${PORT}`));
