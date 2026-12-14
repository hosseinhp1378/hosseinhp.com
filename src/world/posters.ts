// Posters (DESIGN.md, section 11): when the world can't run (no WebGL, or the
// lowest tier still stutters), each place shows a still of itself, rendered
// from the world by scripts/render-posters.mjs, fitted into the free part of
// the screen. The pins sit on the still's parts and open the same cards; a
// desk part lists its layers instead of coming apart. The gym's serve needs
// the world, so its play stays hidden and its words carry the place. No
// three.js here: this is the light path.
import type { Rect } from "./camera";
import { makeCards } from "./cards";
import { drawPins, layoutPins, setStems } from "./pin-layout";
import data from "./posters.json";
import { setAboveTabbable, setTabbable } from "./tab-order";
import { sideBySide, sideFrame } from "./frame";
import { barSpace } from "@/lib/bar";

type Shape = { src: string; w: number; h: number; background: string; anchors: Record<string, number[]> };
const PLACES = ["home", "desk", "gym", "door"] as const;
const SHAPES = data as Record<(typeof PLACES)[number], { portrait: Shape; landscape: Shape }>;

export function startPosters(): () => void {
  const root = document.documentElement;
  const stage = document.getElementById("stage");
  const bar = document.getElementById("bar");
  const lines = document.getElementById("lines") as SVGSVGElement | null;
  if (!stage || !bar || !lines) return () => {};
  root.classList.add("no-gl", "posters");
  // the stills are drawn at once: the hints can show (globals.css)
  root.dataset.world = "ready";
  const ac = new AbortController();
  const { signal } = ac;
  const places = [...document.querySelectorAll<HTMLElement>(".place")];
  const panels = places.map((p) => p.querySelector<HTMLElement>(".panel"));
  const groupAt: (HTMLElement | undefined)[] = [];
  for (const g of stage.querySelectorAll<HTMLElement>(".ovg")) groupAt[Number(g.dataset.stop)] = g;
  const mark = document.querySelector<SVGElement>(".bar .mark");

  // the debug probe the checks read, as the world's
  const probe = { frames: 0, u: 0, settled: -1, running: false, ready: true, posters: true, calls: 0, tris: 0, liberoPx: 0 };
  (window as unknown as { __world?: typeof probe }).__world = probe;

  // one still per place, the shape chosen to fit its free frame
  const layer = document.createElement("div");
  layer.className = "poster";
  layer.setAttribute("aria-hidden", "true");
  stage.querySelector("canvas")?.after(layer);
  const imgs = PLACES.map(() => {
    const img = document.createElement("img");
    img.alt = "";
    img.decoding = "async";
    layer.append(img);
    return img;
  });

  // On phones each place's words sit at the bottom of its screen and the still
  // gets the rest, as in the world; wide screens and phones held sideways put
  // the words on the left.
  // The words are measured with no card open, so opening one never moves the
  // still, and the desk keeps a row for the monitor's tabs under the bar.
  const frameH: number[] = [];
  const frameTop = (i: number) =>
    barSpace(bar) + 14 + (i === 1 ? (groupAt[1]?.querySelector<HTMLElement>(".pin.tab")?.offsetHeight ?? 0) + 4 : 0);
  const measure = () => {
    const wide = sideBySide(stage.clientWidth, stage.clientHeight);
    places.forEach((p, i) => {
      const panel = panels[i];
      if (wide || !panel) {
        p.style.removeProperty("--frame-h");
        return;
      }
      const open = [...panel.querySelectorAll<HTMLElement>(".card:not([hidden])")];
      const words = panel.querySelector<HTMLElement>(".words");
      const wordsHidden = !!words?.hidden;
      for (const el of open) el.hidden = true;
      if (words) words.hidden = false;
      const ph = panel.offsetHeight;
      for (const el of open) el.hidden = false;
      if (words) words.hidden = wordsHidden;
      frameH[i] = Math.round(Math.max(frameTop(i) + 200 + 12, stage.clientHeight - ph - 12));
      p.style.setProperty("--frame-h", `${frameH[i]}px`);
    });
  };
  const frameOf = (i: number): Rect => {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    if (sideBySide(W, H)) {
      const f = sideFrame(W, H, barSpace(bar));
      // held sideways, the desk keeps its row for the tabs
      if (W < 1000 && i === 1) f.y0 = frameTop(1) - 4;
      return f;
    }
    return { x0: 14, y0: frameTop(i), x1: W - 14, y1: (frameH[i] || H * 0.6) - 12 };
  };

  // not yet any place, so the first update sets the Tab order
  let at = -2;
  let items: ReturnType<typeof layoutPins> = [];
  const fit = (i: number) => {
    const frame = frameOf(i);
    const fw = frame.x1 - frame.x0;
    const fh = frame.y1 - frame.y0;
    const sets = SHAPES[PLACES[i]];
    const shape = Math.abs(Math.log(fw / fh / 0.8)) <= Math.abs(Math.log(fw / fh / 1.6)) ? sets.portrait : sets.landscape;
    const s = Math.min(fw / shape.w, fh / shape.h);
    const x = frame.x0 + (fw - shape.w * s) / 2;
    const y = frame.y0 + (fh - shape.h * s) / 2;
    const img = imgs[i];
    if (img.getAttribute("src") !== shape.src) img.src = shape.src;
    Object.assign(img.style, { left: `${x}px`, top: `${y}px`, width: `${shape.w * s}px`, height: `${shape.h * s}px` });
    return { frame, shape, at: (id: string): [number, number] => [x + (shape.anchors[id]?.[0] ?? 0) * s, y + (shape.anchors[id]?.[1] ?? 0) * s] };
  };

  // The place on screen: one that rests (its top within a pixel of the top of
  // the screen, or above it with the article still reaching the bottom, as when
  // you read down an open card), or else the nearest.
  const update = () => {
    const tops = places.map((p) => p.getBoundingClientRect().top);
    const rests = tops.findIndex((t, i) => Math.abs(t) < 1 || (t < 0 && t + places[i].offsetHeight > innerHeight - 1));
    let near = 0;
    for (let i = 1; i < tops.length; i++) if (Math.abs(tops[i]) < Math.abs(tops[near])) near = i;
    if (rests >= 0) near = rests;
    const resting = rests >= 0;
    const now = resting ? near : -1;
    imgs.forEach((img, i) => img.classList.toggle("on", i === near));
    const shown = fit(near);
    stage.style.backgroundColor = shown.shape.background;
    if (mark && mark.dataset.at !== String(near)) mark.dataset.at = String(near);
    if (now !== at) {
      // another place coming to rest closes a card, as in the world; a scroll through doesn't
      if (now >= 0 && now !== 0) homeCards.close(false);
      if (now >= 0 && now !== 1) deskCards.close(false);
      at = now;
      probe.settled = now;
      // as in the world: the resting place is marked, and only it takes part in Tab
      places.forEach((p, i) => {
        p.toggleAttribute("data-on", i === now);
        const panel = panels[i];
        if (panel) setTabbable(panel, i === now);
      });
      setAboveTabbable(now < 0);
      for (const [i, g] of groupAt.entries()) {
        if (!g) continue;
        // the gym's play needs the world, so its group stays off
        const on = i === now && i !== 2;
        g.classList.toggle("on", on);
        g.inert = !on;
      }
      lines.classList.toggle("on", now >= 0 && now !== 2);
      items = now >= 0 && now !== 2 && groupAt[now] ? layoutPins(groupAt[now], shown.at, shown.frame, stage.clientWidth >= 1000) : [];
    }
    if (items.length) drawPins(items, shown.at, lines);
    else setStems(lines, "");
  };

  const homeCards = makeCards({ group: groupAt[0] ?? stage, panel: panels[0] ?? stage, atPlace: () => at === 0, signal });
  const deskCards = makeCards({
    group: groupAt[1] ?? stage,
    panel: panels[1] ?? stage,
    atPlace: () => at === 1,
    signal,
    // no part comes apart here: its layers are listed instead
    onOpen: (_pin, card) => {
      const details = card.querySelector("details");
      if (details) details.open = true;
    },
  });

  let queued = false;
  const soon = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  };
  addEventListener("scroll", soon, { passive: true, signal });
  addEventListener("resize", () => {
    at = -2;
    measure();
    soon();
  }, { signal });
  measure();
  update();

  return () => {
    ac.abort();
    layer.remove();
    stage.style.removeProperty("background-color");
    places.forEach((p, i) => {
      p.removeAttribute("data-on");
      const panel = panels[i];
      if (panel) setTabbable(panel, true);
    });
    setAboveTabbable(true);
    root.classList.remove("posters");
    delete root.dataset.world;
    delete (window as unknown as { __world?: unknown }).__world;
  };
}
