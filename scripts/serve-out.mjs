#!/usr/bin/env node
// Serves the static export in out/ the way the production host will: clean
// URLs map to .html files, unknown paths get 404.html with a real 404, and
// text is gzipped (Cloudflare compresses text, so uncompressed local numbers
// would overstate transfer time).
// usage: node scripts/serve-out.mjs   (PORT defaults to 4173)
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

function send(req, res, status, file, body) {
  const headers = { "content-type": TYPES[extname(file)] ?? "application/octet-stream", vary: "accept-encoding" };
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
  const path = normalize(decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname));
  for (const file of [join(ROOT, path), join(ROOT, `${path}.html`), join(ROOT, path, "index.html")]) {
    if (await isFile(file)) {
      send(req, res, 200, file, await readFile(file));
      return;
    }
  }
  const notFound = join(ROOT, "404.html");
  send(req, res, 404, notFound, await readFile(notFound));
}).listen(PORT, () => console.log(`serving ${ROOT}/ on http://localhost:${PORT}`));
