// The exploded views' runtime (DESIGN.md, section 9). A scene stands on a small
// plinth floating in front of the desk camera, tilted towards it, scaled to
// fill the free frame with room for its labels above and below. It plays once,
// then rests in its final arrangement; closing shrinks it away over 0.3 s.
// Loaded as its own chunk when the visitor reaches the desk.
import { Group, LineSegments, Matrix4, Mesh, Quaternion, Vector3, type Material, type Object3D, type PerspectiveCamera, type Scene as World } from "three";
import type { Pose, Rect } from "../camera";
import { DEG } from "../model";
import { project, touching, type Box } from "../pins";
import { macbook } from "./macbook";
import { multiplier } from "./multiplier";
import { clamp, lerp, smooth, smoother } from "./parts";
import { partsCreator } from "./parts-creator";
import { photoShark } from "./photo-shark";
import { pricer } from "./pricer";
import type { Devices, LabelSpec, Scene, SceneSpec } from "./types";
import { yard } from "./yard";
import { zebra } from "./zebra";

const SPECS: Record<string, SceneSpec> = {
  zebra,
  "phone-photo-shark": photoShark,
  "tab-multiplier-analysis": multiplier,
  "phone-yard-manager": yard,
  "tab-pricer": pricer,
  "tab-parts-creator": partsCreator,
  macbook,
};

/** A view's words from the content: its layers' names, the marked layer, and any other words. */
export type SceneWords = { focus: string; names: Record<string, string>; words?: Record<string, string> };

type Ctx = {
  world: World;
  devices: Devices;
  /** The model's own materials, which a scene borrows (a lifted device) and never frees. */
  shared: Set<Material>;
  /** The scene labels' layer, in the stage. */
  box: HTMLElement;
  words: Record<string, SceneWords>;
};

type LabelItem = { spec: LabelSpec; el: HTMLElement; off: [number, number] };

export function makeScenes(ctx: Ctx) {
  let active: Scene | null = null;
  let items: LabelItem[] = [];
  let t = 0;
  let closing = 0;

  /** Places the scene's board in the free part of the desk's frame, facing the camera. */
  const place = (sc: Scene, pose: Pose, W: number) => {
    const safe = pose.safe;
    const area: Rect =
      W >= 1000
        ? { x0: lerp(safe.x0, safe.x1, 0.22), y0: safe.y0 + 34, x1: safe.x1 - 10, y1: safe.y1 - 34 }
        : { x0: safe.x0, y0: safe.y0 + 30, x1: safe.x1, y1: safe.y1 - 30 };
    sc.area = area;
    // the board leans towards the camera: almost seen from above, like a game on a table
    const back = pose.fwd.clone().negate();
    const tilt = sc.tilt * DEG;
    const yAxis = pose.up.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(back, Math.sin(tilt)).normalize();
    const xAxis = pose.right.clone();
    const zAxis = new Vector3().crossVectors(xAxis, yAxis).normalize();
    sc.group.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(xAxis, yAxis, zAxis));
    const D = clamp(pose.pos.distanceTo(pose.target) * 0.42, 1.1, 2.4);
    const cx = (area.x0 + area.x1) / 2;
    const cy = (area.y0 + area.y1) / 2;
    const dir = pose.fwd.clone().addScaledVector(pose.right, (cx - pose.cx) / pose.f).addScaledVector(pose.up, -(cy - pose.cy) / pose.f);
    sc.group.position.copy(pose.pos).addScaledVector(dir, D);
    // fit the scene's own key points when it lists them, else the corners of its box
    const e = sc.extent;
    const corners = sc.keys ? sc.keys.map(([x, y, z]) => new Vector3(x, y, z)) : [];
    if (!sc.keys) for (const x of [e[0], e[1]]) for (const y of [e[2], e[3]]) for (const z of [e[4], e[5]]) corners.push(new Vector3(x, y, z));
    let k = 1;
    for (let pass = 0; pass < 3; pass++) {
      sc.group.scale.setScalar(k);
      sc.group.updateMatrixWorld(true);
      const pts = corners.map((c) => project(sc.group.localToWorld(c.clone()), pose));
      const x0 = Math.min(...pts.map((p) => p[0]));
      const x1 = Math.max(...pts.map((p) => p[0]));
      const y0 = Math.min(...pts.map((p) => p[1]));
      const y1 = Math.max(...pts.map((p) => p[1]));
      k *= Math.min(((area.x1 - area.x0) * 0.97) / (x1 - x0), ((area.y1 - area.y0) * 0.97) / (y1 - y0));
      // centre the scene's box in the area
      const depth = sc.group.position.clone().sub(pose.pos).dot(pose.fwd);
      sc.group.position.addScaledVector(pose.right, ((cx - (x0 + x1) / 2) / pose.f) * depth).addScaledVector(pose.up, (-(cy - (y0 + y1) / 2) / pose.f) * depth);
    }
    sc.group.scale.setScalar(k);
    sc.k = k;
    sc.group.updateMatrixWorld(true);
  };

  /** Where a part of the desk sits, in the scene's own frame. */
  const toLocalOf = (group: Group) => (obj: Object3D, offset = new Vector3()) => {
    obj.updateMatrixWorld(true);
    const m = new Matrix4().copy(group.matrixWorld).invert().multiply(obj.matrixWorld);
    const p = new Vector3();
    const q = new Quaternion();
    const s = new Vector3();
    m.decompose(p, q, s);
    p.copy(group.worldToLocal(obj.localToWorld(offset.clone())));
    return { p, q, s: s.x };
  };

  /** Lays the labels out once, from the scene's end state and the camera at rest. */
  const layoutLabels = (sc: Scene, pose: Pose, W: number) => {
    const words = ctx.words[sc.prop];
    ctx.box.replaceChildren();
    items = sc.labels.map((spec) => {
      const el = document.createElement("span");
      el.className = spec.layer && spec.layer === words?.focus ? "xl focus" : "xl";
      el.textContent = (spec.layer ? words?.names[spec.layer] : words?.words?.[spec.word ?? ""]) ?? "";
      ctx.box.append(el);
      return { spec, el, off: [0, 0] };
    });
    sc.update(sc.dur);
    sc.group.updateMatrixWorld(true);
    const A = sc.area;
    const placed: Box[] = [];
    for (const it of items) {
      const w = it.el.offsetWidth;
      const h = it.el.offsetHeight;
      const gap = 9;
      const a = project(it.spec.at(), pose);
      let x = a[0] - w / 2;
      let y = a[1] - h - gap;
      if (it.spec.side === "below") y = a[1] + gap;
      if (it.spec.side === "left") [x, y] = [a[0] - w - gap, a[1] - h / 2];
      if (it.spec.side === "right") [x, y] = [a[0] + gap, a[1] - h / 2];
      // labels stay between the bar and the words: 26 px above the area, 30 below it
      const lo = A.y0 - 26;
      const hi = A.y1 + 30 - h;
      const b: Box = { x: clamp(x, 6, W - w - 6), y: clamp(y, lo, hi), w, h };
      // overlaps are pushed 4 px clear, the other way when there's no room, and
      // beside the other label when there's none either way
      for (let n = 0; n < 10; n++) {
        const hit = placed.find((p) => touching(p, b));
        if (!hit) break;
        const up = it.spec.side === "left" || it.spec.side === "right" ? b.y < hit.y : it.spec.side !== "below";
        const above = hit.y - h - 4;
        const under = hit.y + hit.h + 4;
        const [first, second] = up ? [above, under] : [under, above];
        if (first >= lo && first <= hi) b.y = first;
        else if (second >= lo && second <= hi) b.y = second;
        else b.x = clamp(hit.x + hit.w + 4 + w > W - 6 ? hit.x - w - 4 : hit.x + hit.w + 4, 6, W - w - 6);
      }
      placed.push(b);
      it.off = [b.x - a[0], b.y - a[1]];
    }
  };

  /** Frees what the scene built (a lifted device shares the desk's geometry, so it stays). */
  const now = () => {
    const sc = active;
    if (!sc) return;
    ctx.world.remove(sc.group);
    sc.group.traverse((o) => {
      if (!(o instanceof Mesh || o instanceof LineSegments)) return;
      const m = o.material as Material;
      if (ctx.shared.has(m)) return;
      o.geometry.dispose();
      m.dispose();
    });
    for (const h of sc.hide) h.visible = true;
    ctx.box.replaceChildren();
    items = [];
    active = null;
    closing = 0;
  };

  /** Opens a part's scene; at its end state with reduced motion. Returns whether it plays. */
  const open = (prop: string, pose: Pose, W: number, atEnd: boolean): boolean => {
    now();
    const spec = SPECS[prop];
    if (!spec) return false;
    const group = new Group();
    ctx.world.add(group);
    const sc: Scene = {
      prop,
      group,
      dur: spec.dur,
      extent: spec.extent,
      keys: spec.keys,
      tilt: spec.tilt ?? 60,
      labels: [],
      hide: [],
      update: () => {},
      k: 1,
      area: { x0: 0, y0: 0, x1: 0, y1: 0 },
      toLocal: toLocalOf(group),
    };
    place(sc, pose, W);
    spec.build(sc, ctx.devices);
    for (const h of sc.hide) h.visible = false;
    active = sc;
    closing = 0;
    layoutLabels(sc, pose, W);
    t = atEnd ? sc.dur : 0;
    sc.update(t);
    return t < sc.dur;
  };

  /** One frame of the story; false once it rests in its final arrangement. */
  const step = (dt: number) => {
    if (!active || closing) return false;
    t = Math.min(active.dur, t + dt);
    active.update(t);
    return t < active.dur;
  };

  /** Starts closing; at once with reduced motion. Returns whether it shrinks away over frames. */
  const close = (reduced: boolean) => {
    if (!active) return false;
    if (reduced) {
      now();
      return false;
    }
    closing = 1e-6;
    for (const it of items) it.el.classList.remove("show");
    return true;
  };
  const stepClose = (dt: number) => {
    if (!active) return false;
    closing += dt;
    const k = 1 - smoother(clamp(closing / 0.3, 0, 1));
    active.group.scale.setScalar(active.k * Math.max(k, 0.001));
    if (k <= 0) {
      now();
      return false;
    }
    return true;
  };

  /** Every frame: the labels at their parts' live positions, each from its moment in the story. */
  const follow = (camera: PerspectiveCamera, W: number, H: number, on: boolean) => {
    if (!active) return;
    active.group.visible = on || closing > 0;
    const v = new Vector3();
    for (const it of items) {
      v.copy(it.spec.at()).project(camera);
      const x = ((v.x + 1) / 2) * W;
      const y = ((1 - v.y) / 2) * H;
      it.el.style.transform = `translate(${Math.round(x + it.off[0])}px, ${Math.round(y + it.off[1])}px)`;
      it.el.classList.toggle("show", on && !closing && t >= it.spec.show);
      it.el.classList.toggle("dim", !!it.spec.dim?.(t));
    }
  };

  /** How far a part is out of the room: 0 at rest, 1 apart. The room dims with it. */
  const apartness = () => {
    if (!active) return 0;
    return closing ? 1 - smooth(clamp(closing / 0.3, 0, 1)) : smooth(clamp(t / 0.4, 0, 1));
  };

  return {
    open,
    step,
    close,
    stepClose,
    now,
    follow,
    apartness,
    get active() {
      return active?.prop ?? null;
    },
    get playing() {
      return active !== null && !closing && t < active.dur;
    },
  };
}

export type Scenes = ReturnType<typeof makeScenes>;
