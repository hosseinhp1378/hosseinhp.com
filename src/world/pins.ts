// Pins (DESIGN.md, sections 7 and 10): label flags stuck into the model. The
// flag is the button or the link; a stem and a dot mark the part it belongs to.
// A place's pins are laid out once per place and screen size, from the camera
// at rest, with overlaps solved; every frame after that each pin sits at its
// anchor's live position plus its offset, on whole pixels.
import { Vector3, type Object3D, type PerspectiveCamera } from "three";
import type { Pose, Rect } from "./camera";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Where a pin sits from its anchor, in px: [phones, wide screens]. `flush` sits it just above. */
export type PinSpec = { off: [[number, number], [number, number]]; flush?: boolean };

/** Label offsets from DESIGN.md, section 7. */
export const PIN_SPECS: Record<string, PinSpec> = {
  shelf: { off: [[0, -74], [0, -70]] },
  laptop: { off: [[92, 70], [120, 60]] },
  gaming: { off: [[0, -84], [0, -76]] },
};

type Item = { el: HTMLElement; anchor: string; off: [number, number]; w: number; h: number; stem: boolean };
type Box = { x: number; y: number; w: number; h: number };

// Two boxes closer than 4 px count as touching.
const touching = (a: Box, b: Box) => !(a.x + a.w + 4 <= b.x || b.x + b.w + 4 <= a.x || a.y + a.h + 4 <= b.y || b.y + b.h + 4 <= a.y);

/** A world point through a place's camera at rest, in stage px. */
export function project(v: Vector3, pose: Pose): [number, number] {
  const dx = v.x - pose.pos.x;
  const dy = v.y - pose.pos.y;
  const dz = v.z - pose.pos.z;
  const z = dx * pose.fwd.x + dy * pose.fwd.y + dz * pose.fwd.z;
  const r = dx * pose.right.x + dy * pose.right.y + dz * pose.right.z;
  const u = dx * pose.up.x + dy * pose.up.y + dz * pose.up.z;
  return [pose.cx + (pose.f * r) / z, pose.cy - (pose.f * u) / z];
}

export function makePins(groups: HTMLElement[], lines: SVGSVGElement, marks: Record<string, Object3D>) {
  const layout = { stop: -1, W: 0, H: 0, items: [] as Item[] };
  const at = new Vector3();
  const anchorOf = (id: string) => {
    const m = marks[id];
    if (!m) throw new Error(`world: no marker for ${id}`);
    return m.getWorldPosition(at);
  };
  const live = (v: Vector3, camera: PerspectiveCamera, W: number, H: number): [number, number] => {
    const p = v.clone().project(camera);
    return [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H];
  };

  /** Lays a place's pins out from its camera at rest: each at its offset, nudged clear of the others, inside the free frame. */
  const place = (stop: number, pose: Pose, W: number, H: number) => {
    Object.assign(layout, { stop, W, H, items: [] });
    const group = groups[stop];
    if (!group) return;
    const safe: Rect = pose.safe;
    const placed: Box[] = [];
    for (const pin of group.querySelectorAll<HTMLElement>(".pin")) {
      const id = pin.dataset.prop ?? "";
      const spec = PIN_SPECS[id];
      if (!spec) continue;
      const a = project(anchorOf(id), pose);
      const w = pin.offsetWidth;
      const h = pin.offsetHeight;
      const off = spec.off[W >= 1000 ? 1 : 0];
      const box: Box = { x: a[0] + off[0] - w / 2, y: a[1] + off[1] - h / 2, w, h };
      if (spec.flush) box.y = a[1] - h - 4;
      box.x = clamp(box.x, safe.x0, safe.x1 - w);
      box.y = clamp(box.y, safe.y0, safe.y1 - h);
      // a pin that would overlap another moves above or below it, 8 px clear
      for (let tries = 0; tries < 12; tries++) {
        const hit = placed.find((p) => touching(p, box));
        if (!hit) break;
        const down = box.y + h / 2 > hit.y + hit.h / 2;
        box.y = down ? hit.y + hit.h + 8 : hit.y - h - 8;
        if (box.y < safe.y0 || box.y > safe.y1 - h) {
          box.y = clamp(box.y, safe.y0, safe.y1 - h);
          box.x = hit.x + hit.w + 8 > safe.x1 - w ? hit.x - w - 8 : hit.x + hit.w + 8;
        }
      }
      placed.push(box);
      layout.items.push({ el: pin, anchor: id, off: [box.x - a[0], box.y - a[1]], w, h, stem: true });
    }
  };

  /** Every frame: each pin at its anchor's live position, and its stem from the label's facing edge to a dot on the part. */
  const follow = (camera: PerspectiveCamera, W: number, H: number) => {
    let svg = "";
    for (const it of layout.items) {
      const a = live(anchorOf(it.anchor), camera, W, H);
      const x = Math.round(a[0] + it.off[0]);
      const y = Math.round(a[1] + it.off[1]);
      it.el.style.transform = `translate(${x}px, ${y}px)`;
      if (!it.stem) continue;
      const bx = x + it.w / 2;
      const by = y + it.h / 2 > a[1] ? y : y + it.h;
      svg += `<line x1="${bx}" y1="${by}" x2="${a[0].toFixed(1)}" y2="${a[1].toFixed(1)}"/><circle data-anchor="${it.anchor}" cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="4.5"/>`;
    }
    if (lines.innerHTML !== svg) lines.innerHTML = svg;
  };

  const clear = () => {
    layout.stop = -1;
    layout.items = [];
    if (lines.innerHTML) lines.innerHTML = "";
  };

  return { layout, place, follow, clear, anchorOf };
}
