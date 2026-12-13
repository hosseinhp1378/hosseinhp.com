#!/usr/bin/env node
// render-posters.mjs: the world's posters (DESIGN.md, section 11), one still
// per place in two shapes, rendered from the built world itself through
// `__world.poster`. They show when the world can't run: no WebGL, or the lowest
// tier still stutters (src/world/posters.ts). Writes:
//   public/posters/<place>-<shape>.jpg  the stills
//   src/world/posters.json              each still's size, background and pin anchors
// Run after `npm run build`: node scripts/render-posters.mjs
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const PORT = 4191;
const PLACES = ["home", "desk", "gym", "door"];
// Portrait for phones (the free frame above the words), landscape for wide screens.
const SHAPES = { portrait: [640, 800], landscape: [1280, 800] };

const server = spawn(process.execPath, ["scripts/serve-out.mjs"], { env: { ...process.env, PORT: String(PORT) }, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 600));

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: "networkidle" });
await page.waitForFunction(() => window.__world?.ready, null, { timeout: 60_000 });

mkdirSync("public/posters", { recursive: true });
const data = {};
for (const [i, place] of PLACES.entries()) {
  data[place] = {};
  for (const [shape, [w, h]] of Object.entries(SHAPES)) {
    const { image, anchors, background } = await page.evaluate(([p, ww, hh]) => window.__world.poster(p, ww, hh), [i, w, h]);
    const file = `public/posters/${place}-${shape}.jpg`;
    writeFileSync(file, Buffer.from(image.split(",")[1], "base64"));
    data[place][shape] = { src: `/posters/${place}-${shape}.jpg`, w, h, background, anchors };
    console.log(`render-posters: ${file} (${Math.round((image.length * 0.75) / 1024)} KB)`);
  }
}
writeFileSync("src/world/posters.json", `${JSON.stringify(data, null, 2)}\n`);
console.log("render-posters: src/world/posters.json");
await browser.close();
server.kill();
