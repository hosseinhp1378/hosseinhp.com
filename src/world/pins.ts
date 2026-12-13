// Pins (DESIGN.md, sections 7 and 10): label flags stuck into the model. The
// flag is the button or the link; a stem and a dot mark the part it belongs to.
// A place's pins are laid out once per place and screen size, from the camera
// at rest, with overlaps solved; every frame after that each pin sits at its
// anchor's live position plus its offset, on whole pixels. The layout itself
// is src/world/pin-layout.ts, which the posters share.
import { Vector3, type Object3D, type PerspectiveCamera } from "three";
import type { Pose } from "./camera";
import { drawPins, layoutPins, type Placed } from "./pin-layout";

export { touching, type Box } from "./pin-layout";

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
  const layout = { stop: -1, W: 0, H: 0, items: [] as Placed[] };
  const at = new Vector3();
  const anchorOf = (id: string) => {
    const m = marks[id];
    if (!m) throw new Error(`world: no marker for ${id}`);
    return m.getWorldPosition(at);
  };

  /** Lays a place's pins out from its camera at rest. */
  const place = (stop: number, pose: Pose, W: number, H: number) => {
    const group = groups[stop];
    Object.assign(layout, { stop, W, H, items: group ? layoutPins(group, (id) => project(anchorOf(id), pose), pose.safe, W >= 1000) : [] });
  };

  /** Every frame: the pins at their anchors' live positions. `off` hides them (the desk's, while a part is apart). */
  const follow = (camera: PerspectiveCamera, W: number, H: number, off = false) => {
    const p = new Vector3();
    drawPins(
      layout.items,
      (id) => {
        p.copy(anchorOf(id)).project(camera);
        return [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H];
      },
      lines,
      off,
    );
  };

  const clear = () => {
    for (const it of layout.items) it.el.classList.remove("off");
    layout.stop = -1;
    layout.items = [];
    if (lines.innerHTML) lines.innerHTML = "";
  };
  /** Shows hidden pins at once, so one can take the focus before the next frame. */
  const show = () => {
    for (const it of layout.items) it.el.classList.remove("off");
  };

  return { layout, place, follow, clear, show, anchorOf };
}
