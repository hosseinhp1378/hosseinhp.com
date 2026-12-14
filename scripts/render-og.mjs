#!/usr/bin/env node
// render-og.mjs: the share images (1200x630) that LinkedIn, Gmail and search
// show for a link, one per page. Each is a still of the page's place from the
// world (public/posters, scripts/render-posters.mjs) under a paper card like
// the world's panels: the mark with the orange dot on that place, the page's
// title in Tilt Warp, its line under it, and the address. Every word comes
// from the content layer. Writes public/og/<name>.jpg.
// Run when a page's title, line or place changes: node scripts/render-og.mjs
import { mkdirSync, readFileSync } from "node:fs";
import posters from "../src/world/posters.json" with { type: "json" };
import { chromium } from "playwright";

const load = (path) => import(new URL(`../src/${path}`, import.meta.url));
const [{ site }, { notFound, colophon }, { now }, { world }, { SITE_URL }, ...work] = await Promise.all([
  load("content/en/site.ts"),
  load("content/en/pages.ts"),
  load("content/en/now.ts"),
  load("content/en/world.ts"),
  load("lib/site-url.ts"),
  ...["photo-shark", "parts-creator", "crypto-alerts", "flutter-cortex", "how-i-built-this"].map((slug) => load(`content/en/work/${slug}.ts`)),
]);
const studies = work.map((m) => Object.values(m)[0]);
const host = new URL(SITE_URL).host;
const byline = `${site.name} · ${host}`;

// The place each page belongs to, as its mark's orange dot shows: a project's
// is the place whose prop or card opens it (placeOfProject in src/lib/places.ts),
// the CV's the door, and the rest home. The home page's card shows the desk.
const PLACES = ["home", "desk", "gym", "door"];
const placeOf = (slug) => {
  const i = world.places.findIndex(
    (pl) => pl.props.some((p) => p.opens?.project === slug) || pl.cards.some((c) => c.projects?.includes(slug)),
  );
  return Math.max(0, i);
};
const CARDS = [
  { name: "home", place: 1, title: site.name, line: site.role, foot: host },
  { name: "cv", place: 3, title: notFound.rooms.cv, line: site.role, foot: byline },
  { name: "now", place: 0, title: now.heading ?? notFound.rooms.now, line: now.intro, foot: byline },
  { name: "colophon", place: 0, title: colophon.heading, line: colophon.lede, foot: byline },
  ...studies.map((s) => ({ name: `work-${s.slug}`, place: placeOf(s.slug), title: s.name, line: s.kicker, foot: byline })),
];

const font = (file) => `data:font/woff2;base64,${readFileSync(`src/app/fonts/${file}`).toString("base64")}`;
const still = (place) => `data:image/jpeg;base64,${readFileSync(`public/posters/${PLACES[place]}-landscape.jpg`).toString("base64")}`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// The mark (src/components/Mark.tsx): four dots, the orange one on the place.
const R = 4.9;
const Y = 30.5;
const dot = (cx, orange) => {
  const p = (deg, r = R) => {
    const a = (deg * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(Y - r * Math.sin(a)).toFixed(2)}`;
  };
  const m = R * Math.cos(Math.PI / 8);
  const lit = [p(45, m), p(67.5), p(112.5), p(157.5), p(202.5), p(225, m)].join(" ");
  const shade = [p(225, m), p(247.5), p(292.5), p(337.5), p(22.5), p(45, m)].join(" ");
  return `<polygon points="${lit}" fill="${orange ? "#F47B36" : "#3A4660"}"/><polygon points="${shade}" fill="${orange ? "#C9561A" : "#1B2333"}"/>`;
};
const mark = (at) =>
  `<svg viewBox="0 0 64 64"><rect x="2" y="5" width="60" height="57" rx="13" fill="#1B2333"/><rect x="3" y="3" width="58" height="55" rx="12" fill="#FBFAF6" stroke="#1B2333" stroke-width="2"/>${[13.25, 25.75, 38.25, 50.75].map((x, i) => dot(x, i === at)).join("")}</svg>`;

const html = (c) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "Tilt Warp"; src: url(${font("tilt-warp.woff2")}) format("woff2"); }
@font-face { font-family: "Atkinson Hyperlegible Next"; src: url(${font("atkinson-next.woff2")}) format("woff2"); font-weight: 400 800; }
html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: ${posters[PLACES[c.place]].landscape.background}; }
/* the still at its own size, its middle in the open part right of the card */
.still { position: absolute; left: 240px; top: -85px; width: 1280px; height: 800px; }
.card { position: absolute; left: 48px; top: 48px; bottom: 54px; width: 520px; box-sizing: border-box; padding: 34px 40px 36px;
  display: flex; flex-direction: column; background: #FBFAF6; border: 2px solid #1B2333; border-radius: 16px; box-shadow: 0 6px 0 #1B2333; color: #1B2333; }
.card svg { width: 64px; height: 64px; }
h1 { margin: auto 0 0; font: 400 66px/0.98 "Tilt Warp"; letter-spacing: -0.01em; font-variation-settings: "YROT" -8; }
.line { margin: 16px 0 0; font: 700 26px/1.3 "Atkinson Hyperlegible Next"; color: #4A5366; }
.foot { margin: 22px 0 0; font: 700 22px/1 "Atkinson Hyperlegible Next"; color: #1B2333; }
</style></head><body><img class="still" src="${still(c.place)}" alt=""><div class="card">${mark(c.place)}<h1>${esc(c.title)}</h1><p class="line">${esc(c.line)}</p><p class="foot">${esc(c.foot)}</p></div></body></html>`;

mkdirSync("public/og", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const c of CARDS) {
  await page.setContent(html(c), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const file = `public/og/${c.name}.jpg`;
  await page.screenshot({ path: file, type: "jpeg", quality: 86 });
  console.log(`render-og: ${file}`);
}
await browser.close();
