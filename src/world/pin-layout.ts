// The pins' layout without the renderer, shared by the world (src/world/pins.ts)
// and the posters (src/world/posters.ts). Anchors arrive as screen positions:
// the world projects its markers through the camera, the posters read them
// from the still they were rendered with.
import type { Rect } from "./camera";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Where a pin sits from its anchor, in px: [phones, wide screens]. `flush` sits it just above. */
export type PinSpec = { off: [[number, number], [number, number]]; flush?: boolean };

/** Label offsets from DESIGN.md, section 7. */
export const PIN_SPECS: Record<string, PinSpec> = {
  shelf: { off: [[0, -74], [0, -70]] },
  laptop: { off: [[92, 70], [120, 60]] },
  gaming: { off: [[0, -84], [0, -76]] },
  macbook: { off: [[-96, 118], [-150, 96]] },
  "phone-photo-shark": { off: [[26, 112], [120, 70]] },
  "phone-yard-manager": { off: [[18, 166], [150, 124]] },
  zebra: { off: [[-8, -96], [-120, -40]] },
  letterbox: { off: [[0, -30], [0, -30]], flush: true },
  envelope: { off: [[86, 70], [110, 60]] },
};

/** A pin's stem: ink for a pin, brass for the letterbox's plate, none for a tab or a chip. */
type Stem = "pin" | "plate" | null;
export type Placed = { el: HTMLElement; anchor: string; off: [number, number]; w: number; h: number; stem: Stem };
export type Box = { x: number; y: number; w: number; h: number };
/** An anchor's position on the stage, in px. */
export type AnchorAt = (id: string) => [number, number];

// Two boxes closer than 4 px count as touching.
export const touching = (a: Box, b: Box) => !(a.x + a.w + 4 <= b.x || b.x + b.w + 4 <= a.x || a.y + a.h + 4 <= b.y || b.y + b.h + 4 <= a.y);

/** Lays a place's pins out: each at its offset, nudged clear of the others, inside the free frame. */
export function layoutPins(group: HTMLElement, at: AnchorAt, safe: Rect, wide: boolean): Placed[] {
  const items: Placed[] = [];
  const placed: Box[] = [];
  // the monitor's tabs sit in a row on its top edge, 4 px apart, with no stem.
  // The frame keeps a row for them above the model; they never go above it.
  // A row wider than the frame (a narrow screen with wide text) wraps, and the
  // next row sits under it, over the monitor's top.
  const tabs = [...group.querySelectorAll<HTMLElement>(".pin.tab")];
  if (tabs.length) {
    const a = at("monitor-top");
    const rows: HTMLElement[][] = [[]];
    let width = 0;
    for (const t of tabs) {
      const row = rows[rows.length - 1];
      if (row.length && width + 4 + t.offsetWidth > safe.x1 - safe.x0) {
        rows.push([t]);
        width = t.offsetWidth;
      } else {
        width += (row.length ? 4 : 0) + t.offsetWidth;
        row.push(t);
      }
    }
    let y = Math.max(a[1] - tabs[0].offsetHeight + 1, safe.y0 - tabs[0].offsetHeight - 4);
    for (const row of rows) {
      const total = row.reduce((sum, t) => sum + t.offsetWidth, 0) + 4 * (row.length - 1);
      let x = clamp(a[0] - total / 2, safe.x0, safe.x1 - total);
      for (const t of row) {
        const w = t.offsetWidth;
        const h = t.offsetHeight;
        placed.push({ x, y, w, h });
        items.push({ el: t, anchor: "monitor-top", off: [x - a[0], y - a[1]], w, h, stem: null });
        x += w + 4;
      }
      y += row[0].offsetHeight + 4;
    }
  }
  for (const pin of group.querySelectorAll<HTMLElement>(".pin:not(.tab)")) {
    const id = pin.dataset.prop ?? "";
    const spec = PIN_SPECS[id];
    if (!spec) continue;
    const a = at(id);
    const w = pin.offsetWidth;
    const h = pin.offsetHeight;
    const off = spec.off[wide ? 1 : 0];
    const box: Box = { x: a[0] + off[0] - w / 2, y: a[1] + off[1] - h / 2, w, h };
    if (spec.flush) box.y = a[1] - h - 4;
    const inFrame = (b: Box) => {
      b.x = clamp(b.x, safe.x0, safe.x1 - w);
      b.y = clamp(b.y, safe.y0, safe.y1 - h);
      return b;
    };
    const free = (b: Box) => !placed.some((p) => touching(p, b));
    inFrame(box);
    const wanted = { x: box.x, y: box.y };
    // a pin that would overlap another moves above or below it, 8 px clear
    for (let tries = 0; tries < 12 && !free(box); tries++) {
      const hit = placed.find((p) => touching(p, box)) as Box;
      const down = box.y + h / 2 > hit.y + hit.h / 2;
      box.y = down ? hit.y + hit.h + 8 : hit.y - h - 8;
      if (box.y < safe.y0 || box.y > safe.y1 - h) box.x = hit.x + hit.w + 8 > safe.x1 - w ? hit.x - w - 8 : hit.x + hit.w + 8;
      inFrame(box);
    }
    // Still crowded (a small screen, or large text): the free spot in the frame
    // nearest to where the pin wanted to be, on a 12 px grid.
    if (!free(box)) {
      let best: Box | null = null;
      let bestD = Infinity;
      for (let y = safe.y0; y <= safe.y1 - h; y += 12) {
        for (let x = safe.x0; x <= safe.x1 - w; x += 12) {
          const d = Math.hypot(x - wanted.x, y - wanted.y);
          if (d < bestD && free({ x, y, w, h })) {
            best = { x, y, w, h };
            bestD = d;
          }
        }
      }
      if (best) Object.assign(box, best);
    }
    placed.push(box);
    items.push({ el: pin, anchor: id, off: [box.x - a[0], box.y - a[1]], w, h, stem: pin.classList.contains("plate") ? "plate" : "pin" });
  }
  // a chip hangs 10 px under its anchor, with no stem (the door's copy button)
  for (const chip of group.querySelectorAll<HTMLElement>(".chip[data-anchor]")) {
    const id = chip.dataset.anchor ?? "";
    const a = at(id);
    const w = chip.offsetWidth;
    const x = clamp(a[0] - w / 2, safe.x0, safe.x1 - w);
    items.push({ el: chip, anchor: id, off: [x - a[0], 10], w, h: chip.offsetHeight, stem: null });
  }
  return items;
}

/**
 * Each pin at its anchor's position plus its offset, on whole pixels, and its
 * stem from the label's facing edge to a dot on the part. `off` hides the pins
 * (the desk's, while a part is apart).
 */
export function drawPins(items: Placed[], at: AnchorAt, lines: SVGSVGElement, off = false) {
  let svg = "";
  for (const it of items) {
    it.el.classList.toggle("off", off);
    if (off) continue;
    const a = at(it.anchor);
    const x = Math.round(a[0] + it.off[0]);
    const y = Math.round(a[1] + it.off[1]);
    it.el.style.transform = `translate(${x}px, ${y}px)`;
    if (!it.stem) continue;
    const bx = x + it.w / 2;
    const by = y + it.h / 2 > a[1] ? y : y + it.h;
    const plate = it.stem === "plate";
    svg += `<line${plate ? ' class="plate"' : ""} x1="${bx}" y1="${by}" x2="${a[0].toFixed(1)}" y2="${a[1].toFixed(1)}"/><circle${plate ? ' class="plate"' : ""} data-anchor="${it.anchor}" cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="${plate ? 4 : 4.5}"/>`;
  }
  setStems(lines, svg);
}

// What each stems layer last got: innerHTML reads `<line/>` back as
// `<line></line>`, so comparing with it would rewrite the SVG every frame.
const stems = new WeakMap<SVGSVGElement, string>();

/** Writes a stems layer's markup only when it changed; "" clears it. */
export function setStems(lines: SVGSVGElement, svg: string) {
  if ((stems.get(lines) ?? lines.innerHTML) === svg) return;
  lines.innerHTML = svg;
  stems.set(lines, svg);
}
