// The exploded views' shared parts (DESIGN.md, section 9): flat paint lit from
// above (the top is the paint, the sides darker), some parts outlined in ink,
// no textures, and the helpers the scenes animate with. Ported from board v3.
import {
  type BufferGeometry,
  EdgesGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  SRGBColorSpace,
  Vector3,
} from "three";
import { col, frame, Kit, type Frame } from "../kit";

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
export const V3 = (x: number, y: number, z: number) => new Vector3(x, y, z);

/** How far t is through the span a to b, from 0 to 1. */
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);
/** A short flash around a moment. */
export const bump = (t: number, at: number, w = 0.06) => Math.exp(-(((t - at) / w) ** 2));

/** A paint made lighter or darker. */
export function tint(hex: string, m: number): string {
  return `#${col(hex).clone().multiplyScalar(m).getHexString(SRGBColorSpace)}`;
}
/** A box's faces: the top is the paint, the sides 70 to 90% of it, the bottom 55%. */
export const BOXC = (c: string) => [tint(c, 0.8), tint(c, 0.8), c, tint(c, 0.55), tint(c, 0.9), tint(c, 0.7)];
export const CYLC = (c: string) => [tint(c, 0.82), c, tint(c, 0.55)];
export const ICOC = (c: string) => c;
/** Each scene stands on a small plinth, like the world's own base. */
export const PLINTH = ["#1C2436", "#1C2436", "#D7CFBF", "#1C2436", "#2A3348", "#1C2436"];

export type Piece = Mesh<BufferGeometry, MeshBasicMaterial>;

/** One part of a scene: its own unlit mesh, so it can move and flash on its own. */
export function piece(build: (f: Frame) => void, opts: { opacity?: number } = {}): Piece {
  const k = new Kit();
  build(frame(k));
  return new Mesh(k.geometry(), new MeshBasicMaterial({ vertexColors: true, transparent: opts.opacity !== undefined, opacity: opts.opacity ?? 1 }));
}

/** An ink outline round a part. */
export function outline<T extends Mesh>(mesh: T): T {
  mesh.add(new LineSegments(new EdgesGeometry(mesh.geometry, 30), new LineBasicMaterial({ color: "#1B2333" })));
  return mesh;
}

/** A walker along a polyline in the scene's floor plane: distance in, point out. */
export function walker(points: readonly (readonly [number, number])[]) {
  const cum = [0];
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return {
    cum,
    at(distance: number, out: Vector3) {
      const d = clamp(distance, 0, cum[cum.length - 1]);
      let i = 1;
      while (i < cum.length - 1 && cum[i] < d) i++;
      const t = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
      return out.set(lerp(points[i - 1][0], points[i][0], t), 0, lerp(points[i - 1][1], points[i][1], t));
    },
  };
}

export type Keys = readonly (readonly [number, number])[];
/** Keyframes [time, value], eased between neighbours. */
export function keyed(KF: Keys, t: number): number {
  if (t <= KF[0][0]) return KF[0][1];
  for (let i = 1; i < KF.length; i++) {
    if (t <= KF[i][0]) return lerp(KF[i - 1][1], KF[i][1], smooth((t - KF[i - 1][0]) / (KF[i][0] - KF[i - 1][0])));
  }
  return KF[KF.length - 1][1];
}
/** Keyframes [time, value] that hold each value until the next. */
export function stepped(KF: Keys, t: number, before: number): number {
  let v = before;
  for (const [at, val] of KF) if (t >= at) v = val;
  return v;
}

/** A signal mark: three bars, lit from the left as the network gets better. */
export function signalBars(parent: Object3D, x: number, y: number, z: number): Piece[] {
  return [0.08, 0.13, 0.18].map((h, i) => {
    const m = piece((f) => f.box(0, 0, 0, 0.05, h, 0.05, BOXC("#1C2436")));
    m.position.set(x - 0.075 + i * 0.075, y, z);
    parent.add(m);
    return m;
  });
}

const UP = new Vector3(0, 1, 0);
const along = new Vector3();
/** Stretches a rod between two points. */
export function setRod(m: Object3D, a: Vector3, b: Vector3) {
  along.copy(b).sub(a);
  m.position.lerpVectors(a, b, 0.5);
  m.scale.set(1, Math.max(0.001, along.length()), 1);
  m.quaternion.setFromUnitVectors(UP, along.normalize());
}
/** A thin rod from a to b: a connector, a line between nodes. */
export function rod(a: Vector3, b: Vector3, r: number, color: string, segments = 5): Piece {
  const m = piece((f) => f.ccyl(0, 0, 0, r, 1, CYLC(color), segments));
  setRod(m, a, b);
  return m;
}

/** A low-poly car, facing +x. */
export function carPiece(body: string, glass: string): Piece {
  return piece((f) => {
    f.box(0, 0.035, 0, 0.3, 0.07, 0.15, BOXC(body));
    f.box(-0.02, 0.105, 0, 0.16, 0.06, 0.13, BOXC(glass));
    for (const x of [-0.1, 0.1]) for (const z of [-0.075, 0.075]) f.ccyl(x, 0.035, z, 0.035, 0.03, CYLC("#1C2436"), 8, 0.035, Math.PI / 2);
  });
}

/** Text drawn as lines: a sheet's or a card's rows, never letters. */
export function textRows(f: Frame, x0: number, z0: number, w: number, n: number, gap: number, y: number, color: string, seed = 1) {
  for (let i = 0; i < n; i++) {
    const wi = w * (0.62 + 0.38 * Math.abs(Math.sin(i * 2.3 + seed)));
    f.box(x0 + wi / 2, y, z0 + i * gap, wi, 0.004, gap * 0.38, color);
  }
}
