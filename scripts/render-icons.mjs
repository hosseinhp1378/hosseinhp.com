#!/usr/bin/env node
// render-icons.mjs: the mark's icons (DESIGN.md, section 4), from src/app/icon.svg
// (the 16 px tab icon) and the mark's geometry (src/components/Mark.tsx):
//   src/app/favicon.ico    16, 32 and 48 px renders of icon.svg, stored as PNGs
//   src/app/apple-icon.png 180 px, the faceted dots on a full-bleed paper square
//                          (iOS rounds the corners itself)
// It renders in the installed Chrome through Playwright. Run: node scripts/render-icons.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const tab = readFileSync("src/app/icon.svg", "utf8");

// The same octagons as Mark.tsx: a lit half facing the upper left, a shaded half.
const octagon = (cx, cy, r, lit, shade) => {
  const p = (deg, rr = r) => {
    const a = (deg * Math.PI) / 180;
    return `${(cx + rr * Math.cos(a)).toFixed(2)},${(cy - rr * Math.sin(a)).toFixed(2)}`;
  };
  const m = r * Math.cos(Math.PI / 8);
  return (
    `<polygon points="${[p(45, m), p(67.5), p(112.5), p(157.5), p(202.5), p(225, m)].join(" ")}" fill="${lit}"/>` +
    `<polygon points="${[p(225, m), p(247.5), p(292.5), p(337.5), p(22.5), p(45, m)].join(" ")}" fill="${shade}"/>`
  );
};
const home = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#FBFAF6"/>${[13.25, 25.75, 38.25, 50.75]
  .map((x, i) => (i === 0 ? octagon(x, 32, 5.2, "#F47B36", "#C9561A") : octagon(x, 32, 5.2, "#3A4660", "#1B2333")))
  .join("")}</svg>`;

const browser = await chromium.launch({ channel: "chrome" });
// A fresh page at each icon's exact size: resizing one page between shots left
// stale tiles in the capture.
async function render(svg, px) {
  const ctx = await browser.newContext({ deviceScaleFactor: 1, viewport: { width: px, height: px } });
  const page = await ctx.newPage();
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace("<svg ", `<svg style="display:block" width="${px}" height="${px}" `)}</body></html>`);
  const png = await page.screenshot({ omitBackground: true });
  await ctx.close();
  return png;
}

const sizes = [16, 32, 48];
const pngs = [];
for (const px of sizes) pngs.push(await render(tab, px));
writeFileSync("src/app/apple-icon.png", await render(home, 180));
await browser.close();

// An ICO is a 6-byte header, a 16-byte entry per image, then the images; each
// image here is a whole PNG, which every current browser reads.
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((px, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(px, e);
  header.writeUInt8(px, e + 1);
  header.writeUInt16LE(1, e + 4);
  header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(pngs[i].length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += pngs[i].length;
});
writeFileSync("src/app/favicon.ico", Buffer.concat([header, ...pngs]));
console.log("render-icons: src/app/favicon.ico (16, 32, 48 px) and src/app/apple-icon.png (180 px)");
