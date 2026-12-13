// The model of the day (DESIGN.md, section 5), ported from board C version 3:
// the plinth, home, the office desk, the school gym and the front door, the
// character in each place, and the generic teammates. Every prop here is
// registered in src/content/props.ts or is neutral.
import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  PlaneGeometry,
  Scene,
  Shape,
  ShadowMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
} from "three";
import { Kit, M, P, frame, type Frame } from "./kit";

export const DEG = Math.PI / 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const HOME = { x0: -29.4, x1: -22.6, z0: -4.6, z1: 4.6 } as const;
export const OFFICE = { x0: -14.5, x1: -3.5, z0: -1.2, z1: 4.2 } as const;
export const GYM = { x0: -0.6, x1: 17.4, z0: -17.5, z1: 10, cx: 8.4, net: -4.5, nb: 4.5, fb: -13.5, H: 7.6 } as const;
export const DOOR = { x: -25.8, z: HOME.z0 } as const;
const SOFA = { x: -27.35, z: 0.62 };
const SHELF = { x: -27.35, y: 1.74 };
const GAMING = { x: -24.15, z: 0.52 };
const DESK = { x: -7.1, z: -0.62, y: 0.16 + 0.76 };
const CHAIR = { x: DESK.x - 0.05, z: DESK.z + 1.05 };
const MON = { x: DESK.x + 0.05, y: DESK.y, z: DESK.z - 0.22 };

export const V3 = (x: number, y: number, z: number) => new Vector3(x, y, z);

export type Materials = {
  solid: MeshLambertMaterial;
  glow: MeshBasicMaterial;
  win: MeshBasicMaterial;
  lamp: MeshBasicMaterial;
  shade: MeshBasicMaterial;
};

type Hole = [number, number, number, number];

const JOINTS = ["spine", "head", "shL", "shR", "elL", "elR", "hpL", "hpR", "knL", "knR"] as const;
type JointName = (typeof JOINTS)[number] | "hips";
export type Figure = { root: Group; J: Record<JointName, Group> };
type Pose = Record<(typeof JOINTS)[number], [number, number, number]>;

// Poses are joint angles in degrees: [x, y, z]. A positive x swings a hanging limb
// back, and tips the spine and the head (which point up) forward.
export const POSES = {
  stand: { spine: [0, 0, 0], head: [0, 0, 0], shL: [0, 0, -6], shR: [0, 0, 6], elL: [-8, 0, 0], elR: [-8, 0, 0], hpL: [0, 0, -3], hpR: [0, 0, 3], knL: [0, 0, 0], knR: [0, 0, 0] },
  sofa: { spine: [10, 0, 0], head: [16, 0, 0], shL: [-28, 0, -8], shR: [-28, 0, 8], elL: [-62, 0, 0], elR: [-62, 0, 0], hpL: [-88, 0, -6], hpR: [-88, 0, 6], knL: [84, 0, 0], knR: [84, 0, 0] },
  desk: { spine: [-8, 0, 0], head: [8, 0, 0], shL: [-46, 0, -10], shR: [-46, 0, 10], elL: [-52, 0, 0], elR: [-52, 0, 0], hpL: [-88, 0, -5], hpR: [-88, 0, 5], knL: [80, 0, 0], knR: [80, 0, 0] },
  // The libero leans forward with his head up and his hands low, in front of his knees.
  ready: { spine: [30, 0, 0], head: [-22, 0, 0], shL: [-60, 0, -12], shR: [-60, 0, 12], elL: [-28, 0, 0], elR: [-28, 0, 0], hpL: [-52, 0, -14], hpR: [-52, 0, 14], knL: [70, 0, 0], knR: [70, 0, 0] },
  // The dig: arms straight and together, about 44 degrees below level.
  dig: { spine: [34, 0, 0], head: [-26, 0, 0], shL: [-80, 0, 24], shR: [-80, 0, -24], elL: [-2, 0, 0], elR: [-2, 0, 0], hpL: [-74, 0, -16], hpR: [-74, 0, 16], knL: [92, 0, 0], knR: [92, 0, 0] },
  // A ball out of reach: a lunge with the arms stretched out after it.
  reach: { spine: [40, 0, 0], head: [-30, 0, 0], shL: [-100, 0, -10], shR: [-100, 0, 10], elL: [-4, 0, 0], elR: [-4, 0, 0], hpL: [-40, 0, -30], hpR: [-10, 0, 26], knL: [70, 0, 0], knR: [16, 0, 0] },
  door: { spine: [0, 0, 0], head: [6, 0, 0], shL: [-2, 0, -6], shR: [-62, 6, 4], elL: [-10, 0, 0], elR: [-24, 0, 0], hpL: [0, 0, -3], hpR: [0, 0, 3], knL: [2, 0, 0], knR: [2, 0, 0] },
} satisfies Record<string, Pose>;
export type PoseName = keyof typeof POSES;

export function applyPose(fig: Figure, a: Pose, b: Pose = a, t = 0): void {
  for (const k of JOINTS) {
    const pa = a[k];
    const pb = b[k];
    fig.J[k].rotation.set(lerp(pa[0], pb[0], t) * DEG, lerp(pa[1], pb[1], t) * DEG, lerp(pa[2], pb[2], t) * DEG, "XYZ");
  }
}

const w = new Vector3();
/** Stands a posed figure on the floor: lowers the hips until the lowest shoe touches it. */
export function ground(fig: Figure): void {
  fig.J.hips.position.y = 0.93;
  fig.root.updateMatrixWorld(true);
  let low = Infinity;
  for (const s of ["L", "R"] as const) {
    fig.J[`kn${s}`].localToWorld(w.set(0, -0.475, 0.05));
    low = Math.min(low, w.y);
  }
  fig.J.hips.position.y -= low - fig.root.position.y;
}

export type Model = {
  scene: Scene;
  mat: Materials;
  marks: Record<string, Object3D>;
  /** The desk's devices by prop id, so a part can come apart (src/world/scenes/). */
  devices: Record<string, Group>;
  hero: { kit: Figure; day: Figure };
  /** Puts him in place i (0 home, 1 desk, 2 gym, 3 door). */
  placeHero: (i: number) => void;
  /** The team banner, drawn once the display font is in, in that font's family. */
  makeBanner: (name: string, family: string) => void;
  triangles: number;
};

/**
 * Builds the model in steps, with a `pause` between them, so the page stays
 * responsive while the world gets ready (no single long task).
 */
export async function buildModel(pause: () => Promise<void>): Promise<Model> {
  const scene = new Scene();
  const mat: Materials = {
    solid: new MeshLambertMaterial({ vertexColors: true }),
    glow: new MeshBasicMaterial({ vertexColors: true }),
    win: new MeshBasicMaterial({ vertexColors: true }),
    lamp: new MeshBasicMaterial({ vertexColors: true }),
    shade: new MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
  };
  const K = { solid: new Kit(), glow: new Kit(), win: new Kit(), lamp: new Kit(), shade: new Kit() };
  const S = frame(K.solid);
  const G = frame(K.glow);
  const Wn = frame(K.win);
  const L = frame(K.lamp);
  const SH = frame(K.shade);
  const marks: Record<string, Object3D> = {};

  // Every pinned prop is its own mesh, so a pin can name its object.
  const propMesh = (id: string, build: (f: Frame) => void) => {
    const k = new Kit();
    build(frame(k));
    const m = new Mesh(k.geometry(), mat.solid);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.prop = id;
    scene.add(m);
    return m;
  };
  // A marker: a point on an object's surface. It moves with the object.
  const mark = (id: string, obj: Object3D, x: number, y: number, z: number) => {
    const o = new Object3D();
    o.position.set(x, y, z);
    obj.add(o);
    marks[id] = o;
  };

  /* The plinth: the model's base. */
  const roundedRect = (x0: number, z0: number, x1: number, z1: number, r: number, seg = 2) => {
    const sh = new Shape();
    const pts: [number, number][] = [];
    const corner = (cx: number, cz: number, a0: number) => {
      for (let i = 0; i <= seg; i++) {
        const a = a0 + (i / seg) * (Math.PI / 2);
        pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
      }
    };
    corner(x1 - r, z1 - r, 0);
    corner(x0 + r, z1 - r, Math.PI / 2);
    corner(x0 + r, z0 + r, Math.PI);
    corner(x1 - r, z0 + r, Math.PI * 1.5);
    sh.moveTo(pts[0][0], -pts[0][1]);
    for (let i = pts.length - 1; i > 0; i--) sh.lineTo(pts[i][0], -pts[i][1]);
    return sh;
  };
  K.solid.add(new ExtrudeGeometry(roundedRect(-32.5, -20, 19.6, 13.6, 3, 2), { depth: 1.3, bevelEnabled: false }), [P.plinthTop, P.plinthSide], M(0, -1.3, 0, 0, -Math.PI / 2));
  K.solid.add(new ExtrudeGeometry(roundedRect(-32.56, -20.06, 19.66, 13.66, 3.06, 2), { depth: 0.1, bevelEnabled: false }), [P.cream, P.cream], M(0, -0.14, 0, 0, -Math.PI / 2));

  // A wall along z at x (or along x at z), with rectangular holes [a, b, ya, yb].
  // Every wall top gets a thin ink cap: the cut face of an architectural model.
  const spans = (a0: number, a1: number, y0: number, y1: number, holes: Hole[]) => {
    const out: Hole[] = [];
    const as = [...new Set([a0, a1, ...holes.flatMap((h) => [h[0], h[1]])])].sort((a, b) => a - b);
    for (let i = 0; i < as.length - 1; i++) {
      const aa = as[i];
      const ab = as[i + 1];
      const am = (aa + ab) / 2;
      const cut = holes.filter((h) => am > h[0] && am < h[1]);
      const ys = [...new Set([y0, y1, ...cut.flatMap((h) => [h[2], h[3]])])].sort((a, b) => a - b);
      for (let j = 0; j < ys.length - 1; j++) {
        const ym = (ys[j] + ys[j + 1]) / 2;
        if (cut.some((h) => ym > h[2] && ym < h[3])) continue;
        out.push([aa, ab, ys[j], ys[j + 1]]);
      }
    }
    return out;
  };
  const wallX = (f: Frame, x: number, z0: number, z1: number, y0: number, y1: number, t: number, cOut: string, cIn: string, holes: Hole[] = [], outSign = 1) => {
    f.box(x, y1, (z0 + z1) / 2, t + 0.02, 0.045, z1 - z0 + 0.02, P.ink);
    for (const [za, zb, ya, yb] of spans(z0, z1, y0, y1, holes)) {
      f.box(x + (outSign * t) / 4, ya, (za + zb) / 2, t / 2, yb - ya, zb - za, cOut);
      f.box(x - (outSign * t) / 4, ya, (za + zb) / 2, t / 2, yb - ya, zb - za, cIn);
    }
  };
  const wallZ = (f: Frame, z: number, x0: number, x1: number, y0: number, y1: number, t: number, cOut: string, cIn: string, holes: Hole[] = [], outSign = 1) => {
    f.box((x0 + x1) / 2, y1, z, x1 - x0 + 0.02, 0.045, t + 0.02, P.ink);
    for (const [xa, xb, ya, yb] of spans(x0, x1, y0, y1, holes)) {
      f.box((xa + xb) / 2, ya, z + (outSign * t) / 4, xb - xa, yb - ya, t / 2, cOut);
      f.box((xa + xb) / 2, ya, z - (outSign * t) / 4, xb - xa, yb - ya, t / 2, cIn);
    }
  };
  // A window: frame, sill and glass (the glass is lit by the hour, not by lamps).
  const windowZ = (x0: number, x1: number, y0: number, y1: number, z: number, outSign = 1, frameC: string = P.cream) => {
    const wd = x1 - x0;
    const h = y1 - y0;
    const xm = (x0 + x1) / 2;
    S.box(xm, y0 - 0.06, z + outSign * 0.12, wd + 0.2, 0.06, 0.16, P.stone);
    S.box(xm, y0, z, wd, 0.06, 0.22, frameC);
    S.box(xm, y1 - 0.06, z, wd, 0.06, 0.22, frameC);
    S.box(x0 + 0.03, y0, z, 0.06, h, 0.22, frameC);
    S.box(x1 - 0.03, y0, z, 0.06, h, 0.22, frameC);
    S.box(xm, y0, z, 0.05, h, 0.12, frameC);
    Wn.box(xm, y0 + 0.06, z, wd - 0.1, h - 0.12, 0.03, P.white);
  };
  const windowX = (z0: number, z1: number, y0: number, y1: number, x: number, outSign = 1, frameC: string = P.cream) => {
    const wd = z1 - z0;
    const h = y1 - y0;
    const zm = (z0 + z1) / 2;
    S.box(x + outSign * 0.12, y0 - 0.06, zm, 0.16, 0.06, wd + 0.2, P.stone);
    S.box(x, y0, zm, 0.22, 0.06, wd, frameC);
    S.box(x, y1 - 0.06, zm, 0.22, 0.06, wd, frameC);
    S.box(x, y0, z0 + 0.03, 0.22, h, 0.06, frameC);
    S.box(x, y0, z1 - 0.03, 0.22, h, 0.06, frameC);
    S.box(x, y0, zm, 0.12, h, 0.05, frameC);
    Wn.box(x, y0 + 0.06, zm, 0.03, h - 0.12, wd - 0.1, P.white);
  };

  /* ----- Home: a small house. The living room (south half) is cut open. ----- */
  {
    const { x0, x1, z0, z1 } = HOME;
    const FL = 0.14;
    const WH = 3.25;
    const T = 0.24;
    const xm = (x0 + x1) / 2;
    S.box(xm, 0, (z0 + z1) / 2, x1 - x0 + 0.3, FL, z1 - z0 + 0.3, P.stone);
    S.box(xm, FL, z1 / 2, x1 - x0 - T, 0.02, z1 - T, P.oak);
    // floorboards: a few darker seams so the floor reads as wood
    for (let i = 0; i < 7; i++) S.box(x0 + 0.55 + i * 0.95, FL + 0.02, z1 / 2, 0.025, 0.004, z1 - 0.3, P.oakDark);
    // east wall with the morning window; north facade with the front door and two windows
    wallX(S, x1, z0, z1, FL, WH, T, P.ochre, P.plasterIn, [[1.5, 3.7, 1.0, 2.55], [-3.4, -1.8, 1.05, 2.3]], 1);
    windowX(1.5, 3.7, 1.0, 2.55, x1, 1);
    windowX(-3.4, -1.8, 1.05, 2.3, x1, 1);
    wallZ(S, z0, x0, x1, FL, WH, T, P.ochre, P.plasterIn, [[-26.4, -25.2, FL, 2.5], [-28.6, -27.3, 1.05, 2.35], [-24.1, -23.0, 1.05, 2.35]], -1);
    windowZ(-28.6, -27.3, 1.05, 2.35, z0, -1);
    windowZ(-24.1, -23.0, 1.05, 2.35, z0, -1);
    // west wall: whole on the north half, cut low on the living room
    wallX(S, x0, z0, 0, FL, WH, T, P.ochre, P.plasterIn, [], -1);
    wallX(S, x0, 0, z1, FL, 0.62, T, P.ochre, P.plasterIn, [], -1);
    // south wall: cut low, with the dark cut face of a section model
    wallZ(S, z1, x0, x1, FL, 0.62, T, P.ochre, P.plasterIn, [], 1);
    // the inner wall behind the sofa, with a doorway to the hall
    wallZ(S, 0, x0, x1, FL, WH, T, P.plasterIn, P.plasterIn, [[-26.0, -25.2, FL, 2.3]], -1);
    S.box(xm, FL, 0.13, x1 - x0 - T, 0.1, 0.03, P.oakDark);
    // the hall floor on the north half
    S.box(xm, FL, z0 / 2, x1 - x0 - T, 0.02, -z0 - T, P.oak);
    // Ceilings are invisible, but they cast shadow: the sun only gets in by the window.
    SH.box(xm, WH, 0, x1 - x0 + 0.4, 0.1, z1 - z0 + 0.4, P.ink);
  }
  // The sofa (neutral), against the inner wall, facing the open side of the room.
  {
    const f = S.sub(M(SOFA.x, 0.16, SOFA.z));
    f.box(0, 0, 0.12, 2.3, 0.28, 0.92, P.sofa);
    f.box(-0.55, 0.28, 0.2, 1.08, 0.16, 0.74, P.sofaLight);
    f.box(0.55, 0.28, 0.2, 1.08, 0.16, 0.74, P.sofaLight);
    f.box(0, 0.28, -0.24, 2.3, 0.56, 0.24, P.sofa, 0, -0.12);
    f.box(-1.08, 0.28, 0.12, 0.2, 0.32, 0.92, P.sofa);
    f.box(1.08, 0.28, 0.12, 0.2, 0.32, 0.92, P.sofa);
    for (const sx of [-1.05, 1.05]) for (const sz of [-0.25, 0.5]) f.box(sx, -0.12, sz, 0.08, 0.12, 0.08, P.oakDark);
  }
  // The shelf with three course badges (hexagonal tiles, no logos, no text).
  const shelf = propMesh("shelf", (root) => {
    const f = root.sub(M(SHELF.x, SHELF.y, 0.12));
    f.box(0, 0, 0.17, 2.0, 0.07, 0.34, P.oak);
    for (const bx of [-0.75, 0.75]) f.box(bx, -0.18, 0.09, 0.06, 0.18, 0.16, P.oakDark);
    const rims = [P.teal, P.navy, P.ochre];
    [-0.6, 0, 0.6].forEach((bx, i) => {
      const stand = M(bx, 0.07 + 0.27, 0.2, 0, Math.PI / 2 - 0.12);
      f.geo(new CylinderGeometry(0.27, 0.27, 0.05, 6), rims[i], stand.clone().multiply(M(0, 0, 0, Math.PI / 6)));
      f.geo(new CylinderGeometry(0.19, 0.19, 0.03, 6), P.cream, stand.clone().multiply(M(0, 0.03, 0, Math.PI / 6)));
      f.geo(new CylinderGeometry(0.07, 0.07, 0.03, 6), rims[i], stand.clone().multiply(M(0, 0.045, 0, Math.PI / 6)));
      f.box(bx, 0.07, 0.1, 0.16, 0.06, 0.14, P.oakDark);
    });
  });
  // Floor lamp (neutral), off in the morning.
  {
    const f = S.sub(M(-28.95, 0.16, 0.5));
    f.cyl(0, 0, 0, 0.2, 0.04, P.ink, 10);
    f.cyl(0, 0.04, 0, 0.025, 1.45, P.ink, 6);
    f.cyl(0, 1.4, 0, 0.28, 0.32, P.cream, 8, 0.16);
  }
  // The gaming setup: a desk with a PC, a monitor, a keyboard, a mouse and a headset.
  const gaming = propMesh("gaming", (root) => {
    const f = root.sub(M(GAMING.x, 0.16, GAMING.z));
    f.box(0, 0.72, 0, 1.6, 0.05, 0.72, P.device);
    for (const sx of [-0.75, 0.75]) f.box(sx, 0, 0, 0.06, 0.72, 0.66, P.device2);
    f.box(0, 0.77, -0.18, 0.28, 0.02, 0.2, P.device2);
    f.box(0, 0.79, -0.2, 0.06, 0.3, 0.05, P.device2);
    f.box(0, 0.98, -0.16, 1.02, 0.6, 0.05, P.device);
    f.box(0, 1.01, -0.133, 0.96, 0.54, 0.01, "#30343D");
    f.box(-0.1, 0.77, 0.12, 0.62, 0.03, 0.2, P.device2);
    for (let r = 0; r < 3; r++) f.box(-0.1, 0.8, 0.06 + r * 0.06, 0.56, 0.008, 0.035, "#5A5E68");
    f.box(0.42, 0.77, 0.12, 0.32, 0.008, 0.28, P.ink);
    f.box(0.42, 0.778, 0.12, 0.07, 0.035, 0.11, P.device2);
    f.cyl(0.68, 0.77, -0.16, 0.07, 0.02, P.device2, 8);
    f.cyl(0.68, 0.79, -0.16, 0.015, 0.34, P.device2, 6);
    f.geo(new TorusGeometry(0.12, 0.022, 4, 10, Math.PI), P.device, M(0.68, 1.06, -0.16));
    f.ccyl(0.56, 1.02, -0.16, 0.055, 0.05, P.device, 8, 0.055, 0, Math.PI / 2);
    f.ccyl(0.8, 1.02, -0.16, 0.055, 0.05, P.device, 8, 0.055, 0, Math.PI / 2);
    f.box(1.03, 0, 0.0, 0.26, 0.54, 0.56, P.device);
    f.box(1.03, 0.06, 0.281, 0.2, 0.42, 0.01, P.device2);
  });
  G.box(GAMING.x + 1.03, 0.16 + 0.48, GAMING.z + 0.29, 0.03, 0.03, 0.01, "#9EC9E8");
  // The pins' anchors (DESIGN.md, section 7): the shelf's middle badge, and the gaming monitor's screen.
  mark("shelf", shelf, SHELF.x, SHELF.y + 0.347, 0.12 + 0.262);
  mark("gaming", gaming, GAMING.x, 0.16 + 1.28, GAMING.z - 0.126);

  await pause();

  /* ----- The office: the desk room is cut open to the south. ----- */
  {
    const { x0, x1, z0, z1 } = OFFICE;
    const FL = 0.14;
    const WH = 3.3;
    const T = 0.24;
    S.box((x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0 + 0.3, FL, z1 - z0 + 0.3, P.stone);
    S.box(-7.1, FL, (z0 + z1) / 2, 7 - T, 0.02, z1 - z0 - T, "#D5C7AE");
    wallZ(S, z0, x0, x1, FL, WH, T, P.pink, P.plasterIn, [[-9.2, -5.0, 0.95, 2.7], [-13.4, -11.6, 1.0, 2.5]], -1);
    windowZ(-9.2, -5.0, 0.95, 2.7, z0, -1);
    windowZ(-13.4, -11.6, 1.0, 2.5, z0, -1);
    wallX(S, -10.6, z0, z1, FL, WH, T, P.plasterIn, P.plasterIn, [], 1);
    wallX(S, x0, z0, z1, FL, WH, T, P.pink, P.plasterIn, [], -1);
    wallZ(S, z1, x0, -10.6, FL, WH, T, P.pink, P.plasterIn, [[-13.2, -11.8, 1.0, 2.5]], 1);
    windowZ(-13.2, -11.8, 1.0, 2.5, z1, 1);
    wallZ(S, z1, -10.6, x1, FL, 0.6, T, P.pink, P.plasterIn, [], 1);
    wallX(S, x1, z0, z1, FL, 0.6, T, P.pink, P.plasterIn, [], 1);
    // the side room's floor; the desk room has no ceiling, so the noon sun reaches the desk
    S.box((x0 - 10.6) / 2, FL, (z0 + z1) / 2, 3.9 - T, 0.02, z1 - z0 - T, P.oak);
  }
  // The office desk (neutral).
  {
    const f = S.sub(M(DESK.x, 0.16, DESK.z));
    f.box(0, 0.72, 0, 2.5, 0.04, 0.9, P.desk);
    for (const sx of [-1.18, 1.18]) for (const sz of [-0.38, 0.38]) f.box(sx, 0, sz, 0.05, 0.72, 0.05, P.deskLeg);
    f.box(0, 0.62, -0.4, 2.3, 0.1, 0.03, P.deskLeg);
  }
  // Desk lamp (neutral), off by day.
  {
    const f = S.sub(M(DESK.x + 1.02, DESK.y, DESK.z - 0.2));
    f.cyl(0, 0, 0, 0.1, 0.03, P.ink, 10);
    f.cbox(0, 0.24, -0.02, 0.025, 0.46, 0.025, P.ink, 0, -0.2);
    f.cbox(-0.12, 0.52, 0.0, 0.025, 0.34, 0.025, P.ink, 0, 0, 1.1);
    f.ccyl(-0.27, 0.56, 0.02, 0.07, 0.14, P.ink, 8, 0.03, 0, 0.9);
  }
  // The chair (neutral).
  {
    const f = S.sub(M(CHAIR.x, 0.16, CHAIR.z));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      f.cbox(Math.sin(a) * 0.2, 0.05, Math.cos(a) * 0.2, 0.05, 0.04, 0.4, P.device, a);
    }
    f.cyl(0, 0.05, 0, 0.03, 0.36, P.grey, 6);
    f.box(0, 0.41, 0, 0.5, 0.08, 0.48, P.device2);
    f.box(0, 0.49, 0.24, 0.46, 0.5, 0.06, P.device2, 0, 0.12);
  }
  // The desk's devices are their own meshes, so each can come apart.
  const devices: Record<string, Group> = {};
  const deviceMesh = (id: string, build: (s: Frame, g: Frame) => void, at: { p: Vector3; ry?: number }) => {
    const ks = new Kit();
    const kg = new Kit();
    build(frame(ks), frame(kg));
    const g = new Group();
    if (ks.n) {
      const m = new Mesh(ks.geometry(), mat.solid);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    }
    if (kg.n) g.add(new Mesh(kg.geometry(), mat.glow));
    g.position.copy(at.p);
    g.rotation.set(0, at.ry ?? 0, 0);
    g.userData.prop = id;
    scene.add(g);
    devices[id] = g;
  };
  // External monitor with three browser tabs.
  deviceMesh("monitor", (s, g) => {
    s.box(0, 0, 0, 0.36, 0.02, 0.24, P.device2);
    s.box(0, 0.02, -0.04, 0.07, 0.3, 0.05, P.device2);
    s.box(0, 0.22, 0, 1.32, 0.8, 0.05, P.device);
    g.box(0, 0.255, 0.027, 1.24, 0.73, 0.004, "#F6F4EE");
    g.box(0, 0.925, 0.03, 1.24, 0.06, 0.004, "#D9DCE2");
    ([["#3E8E87", -0.42], ["#D3A24A", -0.05], ["#3B4E86", 0.32]] as const).forEach(([c, x], i) => g.box(x, 0.93, 0.033, 0.34, 0.052, 0.004, i === 0 ? "#FFFFFF" : c));
    g.box(-0.42, 0.93, 0.0345, 0.3, 0.012, 0.002, "#3E8E87");
    g.box(-0.05, 0.93, 0.0345, 0.3, 0.012, 0.002, "#FFFFFF");
    g.box(0.32, 0.93, 0.0345, 0.3, 0.012, 0.002, "#FFFFFF");
    g.box(-0.47, 0.32, 0.032, 0.22, 0.5, 0.004, "#E3E6EA");
    for (let r = 0; r < 4; r++) g.box(0.12, 0.74 - r * 0.12, 0.032, 0.82, 0.07, 0.004, r === 0 ? "#3E8E87" : "#E7E9ED");
  }, { p: V3(MON.x, MON.y, MON.z) });
  // MacBook, open, in front of the monitor.
  deviceMesh("macbook", (s, g) => {
    s.box(0, 0, 0, 0.6, 0.025, 0.42, P.metal);
    s.box(0, 0.025, -0.02, 0.5, 0.004, 0.2, "#8E939B");
    s.box(0, 0.025, 0.14, 0.2, 0.003, 0.1, "#B2B6BD");
    const lid = M(0, 0.03, -0.205, 0, -0.32);
    s.geo(new BoxGeometry(0.6, 0.4, 0.018), P.metal, lid.clone().multiply(M(0, 0.2, 0)));
    g.geo(new BoxGeometry(0.54, 0.34, 0.004), "#20232B", lid.clone().multiply(M(0, 0.205, 0.011)));
    for (let r = 0; r < 6; r++) {
      const c = ["#7FC6B9", "#E7B565", "#A9B7E8", "#E9E2D2"][r % 4];
      g.geo(new BoxGeometry(0.12 + ((r * 37) % 5) * 0.06, 0.018, 0.004), c, lid.clone().multiply(M(-0.16 + ((r * 13) % 3) * 0.03, 0.33 - r * 0.045, 0.0135)));
    }
  }, { p: V3(DESK.x - 0.12, DESK.y, DESK.z + 0.12) });
  // Two Android test phones on stands, screens on.
  const phone = (s: Frame, g: Frame, screen: (g: Frame, t: Matrix4) => void) => {
    s.box(0, 0, 0.03, 0.16, 0.04, 0.12, P.ink);
    const t = M(0, 0.02, 0, 0, -0.28);
    s.geo(new BoxGeometry(0.17, 0.34, 0.022), P.device, t.clone().multiply(M(0, 0.17, 0)));
    screen(g, t);
  };
  deviceMesh("phone-photo-shark", (s, g) => phone(s, g, (g2, t) => {
    g2.geo(new BoxGeometry(0.15, 0.31, 0.004), "#1B1E24", t.clone().multiply(M(0, 0.17, 0.012)));
    g2.geo(new BoxGeometry(0.13, 0.075, 0.004), "#F3E8D2", t.clone().multiply(M(0, 0.2, 0.0135)));
    g2.geo(new BoxGeometry(0.12, 0.066, 0.004), "#2F5C7C", t.clone().multiply(M(0, 0.2, 0.0145)));
    g2.geo(new CylinderGeometry(0.022, 0.022, 0.004, 10), "#F6F4EE", t.clone().multiply(M(0, 0.06, 0.0135, 0, Math.PI / 2)));
  }), { p: V3(DESK.x + 0.62, DESK.y, DESK.z - 0.08), ry: -0.2 });
  deviceMesh("phone-yard-manager", (s, g) => phone(s, g, (g2, t) => {
    g2.geo(new BoxGeometry(0.15, 0.31, 0.004), "#F6F4EE", t.clone().multiply(M(0, 0.17, 0.012)));
    g2.geo(new BoxGeometry(0.15, 0.045, 0.004), "#3E8E87", t.clone().multiply(M(0, 0.3, 0.0135)));
    for (let r = 0; r < 5; r++) g2.geo(new BoxGeometry(0.12, 0.028, 0.004), r % 2 ? "#E3E6EA" : "#D2D7DE", t.clone().multiply(M(0, 0.24 - r * 0.042, 0.0135)));
  }), { p: V3(DESK.x + 0.86, DESK.y, DESK.z + 0.02), ry: -0.32 });
  // The iPhone lies face down: the square camera block says which phone it is.
  deviceMesh("iphone", (s) => {
    s.box(0, 0, 0, 0.17, 0.02, 0.34, "#3B3F47");
    s.box(-0.04, 0.02, -0.1, 0.075, 0.012, 0.075, "#2B2E35");
    for (const [lx, lz] of [[-0.058, -0.118], [-0.022, -0.118], [-0.04, -0.084]]) s.cyl(lx, 0.03, lz, 0.013, 0.006, "#14161B", 8);
  }, { p: V3(DESK.x + 0.62, DESK.y, DESK.z + 0.32), ry: 0.35 });
  // The Zebra handheld: a rugged body, a raised scan head with a red window.
  deviceMesh("zebra", (s, g) => {
    s.box(0, 0, 0, 0.2, 0.05, 0.4, P.device);
    s.box(0, 0.0, -0.17, 0.21, 0.075, 0.1, P.device2);
    s.box(0, 0.04, -0.222, 0.13, 0.028, 0.006, P.red);
    s.box(-0.105, 0.01, 0.02, 0.012, 0.03, 0.12, "#D8B04A");
    s.box(0.105, 0.01, 0.02, 0.012, 0.03, 0.12, "#D8B04A");
    g.box(0, 0.05, 0.04, 0.16, 0.003, 0.22, "#EAF2EE");
    for (let r = 0; r < 4; r++) g.box(0, 0.0535, 0.12 - r * 0.05, 0.13, 0.002, 0.028, r === 0 ? "#2F807A" : "#C9D4D0");
  }, { p: V3(DESK.x - 0.78, DESK.y, DESK.z + 0.08), ry: 0.42 });
  // Each desk part's dot sits on its screen; the tabs hang from the monitor's top edge.
  {
    const at = (id: string, m: Matrix4, x: number, y: number, z: number) => {
      const p = V3(x, y, z).applyMatrix4(m);
      mark(id, devices[id], p.x, p.y, p.z);
    };
    // the MacBook's screen, on its tilted lid (upper half, clear of his head)
    at("macbook", M(0, 0.03, -0.205, 0, -0.32), 0, 0.27, 0.016);
    // the phones' screens, on their stands, tilted back
    at("phone-photo-shark", M(0, 0.02, 0, 0, -0.28), 0, 0.21, 0.017);
    at("phone-yard-manager", M(0, 0.02, 0, 0, -0.28), 0, 0.21, 0.017);
    // the Zebra's screen, face up
    at("zebra", new Matrix4(), 0, 0.056, 0.04);
    mark("monitor-top", devices.monitor, 0, 0.99, 0.03);
  }

  await pause();

  /* ----- The gym: a school hall with the roof lifted off. ----- */
  {
    const { x0, x1, z0, z1, cx, H } = GYM;
    const T = 0.3;
    S.box((x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0 + 0.4, 0.08, z1 - z0 + 0.4, P.stone);
    S.box((x0 + x1) / 2, 0.08, (z0 + z1) / 2, x1 - x0 - T, 0.02, z1 - z0 - T, P.slate);
    S.box(cx, 0.1, GYM.net, 9, 0.006, 18, P.teal);
    const LW = 0.08;
    const LY = 0.106;
    const line = (x: number, z: number, wd: number, d: number) => S.box(x, LY, z, wd, 0.004, d, P.cream);
    line(cx - 4.5 + LW / 2, GYM.net, LW, 18);
    line(cx + 4.5 - LW / 2, GYM.net, LW, 18);
    line(cx, GYM.nb - LW / 2, 9, LW);
    line(cx, GYM.fb + LW / 2, 9, LW);
    line(cx, GYM.net, 9, LW);
    line(cx, GYM.net + 3, 9, LW);
    line(cx, GYM.net - 3, 9, LW);
    // walls: a painted band below, plaster above
    const band = 2.1;
    const winHoles: Hole[] = [];
    for (let i = 0; i < 5; i++) {
      const zc = -14.2 + i * 5.4;
      winHoles.push([zc - 1.5, zc + 1.5, 3.7, 5.7]);
    }
    wallX(S, x0, z0, z1, 0.08, band, T, P.sage, P.sage, [], -1);
    wallX(S, x0, z0, z1, band, H, T, P.wallUp, P.wallUp, winHoles, -1);
    for (const h of winHoles) windowX(h[0], h[1], h[2], h[3], x0, -1, P.cream);
    wallX(S, x1, z0, z1, 0.08, band, T, P.sage, P.sage, [], 1);
    wallX(S, x1, z0, z1, band, H, T, P.wallUp, P.wallUp, [], 1);
    wallZ(S, z0, x0, x1, 0.08, band, T, P.sage, P.sage, [], -1);
    wallZ(S, z0, x0, x1, band, H, T, P.wallUp, P.wallUp, [], -1);
    wallZ(S, z1, x0, x1, 0.08, 1.1, T, P.sage, P.sage, [], 1);
    SH.box((x0 + x1) / 2, H, (z0 + z1) / 2, x1 - x0 + 0.5, 0.12, z1 - z0 + 0.5, P.ink);
    // wall bars on the east wall: posts and rungs
    for (let sct = 0; sct < 4; sct++) {
      const zc = -11 + sct * 4.2;
      for (const dz of [-0.5, 0.5]) S.box(x1 - 0.26, 0.08, zc + dz, 0.12, 2.7, 0.1, P.oak);
      for (let r = 0; r < 14; r++) S.ccyl(x1 - 0.24, 0.3 + r * 0.18, zc, 0.025, 0.96, P.oak, 6, 0.025, Math.PI / 2);
    }
    // the net: posts, a band, strands and two antennas
    for (const px of [cx - 5.5, cx + 5.5]) {
      S.cyl(px, 0.08, GYM.net, 0.07, 2.6, P.grey, 8);
      S.cyl(px, 0.08, GYM.net, 0.22, 0.06, P.ink, 8);
    }
    S.cbox(cx, 2.4, GYM.net, 9.9, 0.07, 0.02, P.white);
    S.cbox(cx, 1.47, GYM.net, 9.9, 0.04, 0.02, P.white);
    for (let i = 0; i <= 39; i++) S.cbox(cx - 4.95 + i * 0.254, 1.93, GYM.net, 0.012, 0.92, 0.012, P.ink);
    for (let j = 1; j < 4; j++) S.cbox(cx, 1.47 + j * 0.233, GYM.net, 9.9, 0.012, 0.012, P.ink);
    for (const ax of [cx - 4.5, cx + 4.5]) for (let k = 0; k < 8; k++) S.cbox(ax, 2.45 + k * 0.1 + 0.05, GYM.net, 0.022, 0.1, 0.022, k % 2 ? P.white : P.red);
    // hanging lights under the lifted roof, over the sidelines: none hangs between
    // the server and him, so none can hide him or the ball
    for (const lx of [cx - 4.5, cx + 4.5]) {
      for (const lz of [-11, -4.5, 2]) {
        S.box(lx, 6.9, lz, 1.4, 0.12, 0.34, P.grey);
        L.box(lx, 6.88, lz, 1.3, 0.02, 0.26, P.white);
      }
    }
    // scoreboard housing on the north wall: the HTML scoreboard hangs from its left edge
    const housing = propMesh("scoreboard", (f) => f.box(cx + 5.6, 4.4, z0 + 0.25, 3.4, 1.7, 0.18, P.ink));
    mark("gym-wall", housing, cx + 3.9, 5.25, z0 + 0.35);
  }

  await pause();

  /* ----- The door: the house's north side, at night. ----- */
  {
    const z = DOOR.z;
    S.box(DOOR.x, 0, z - 0.45, 1.9, 0.14, 0.7, P.stone);
    S.box(DOOR.x - 0.65, 0.14, z - 0.13, 0.1, 2.46, 0.06, P.cream);
    S.box(DOOR.x + 0.65, 0.14, z - 0.13, 0.1, 2.46, 0.06, P.cream);
    S.box(DOOR.x, 2.5, z - 0.13, 1.4, 0.12, 0.06, P.cream);
    // hall floor and back wall behind the open door, plaster lit from inside
    S.box(DOOR.x, 0.14, z + 1.3, 2.2, 0.02, 2.4, P.oak);
    S.box(DOOR.x, 0.14, z + 2.45, 2.2, 3.0, 0.1, P.plasterIn);
    // the letterbox, brass, on the wall to the left of the door (seen from outside)
    const box = propMesh("letterbox", (f) => {
      f.box(DOOR.x + 1.2, 0.98, z - 0.2, 0.64, 0.48, 0.2, P.brass);
      f.box(DOOR.x + 1.2, 1.38, z - 0.31, 0.48, 0.035, 0.02, "#6B5420");
      f.box(DOOR.x + 1.2, 1.02, z - 0.305, 0.56, 0.26, 0.012, "#E3C77F");
    });
    mark("letterbox", box, DOOR.x + 1.2, 1.435, z - 0.304);
    // under the letterbox, where its copy button hangs
    mark("under-letterbox", box, DOOR.x + 1.2, 0.985, z - 0.302);
    // the porch lamp above the letterbox, so the light falls where the email is
    const lx = DOOR.x + 0.98;
    S.box(lx, 2.36, z - 0.18, 0.08, 0.06, 0.3, P.ink);
    S.box(lx, 2.12, z - 0.36, 0.26, 0.04, 0.26, P.ink);
    S.box(lx, 2.46, z - 0.36, 0.3, 0.05, 0.3, P.ink);
    S.cyl(lx, 2.51, z - 0.36, 0.1, 0.08, P.ink, 4, 0.02);
    L.box(lx, 2.16, z - 0.36, 0.2, 0.3, 0.2, "#FFF1D0");
    L.box(DOOR.x, 2.62, z + 2.38, 0.5, 0.06, 0.2, "#FFF1D0");
  }
  // The door leaf, open inward.
  {
    const k = new Kit();
    const f = frame(k);
    f.box(-0.6, 0, 0, 1.2, 2.36, 0.07, P.green);
    for (const py of [0.25, 1.3]) f.box(-0.6, py, -0.045, 0.86, 0.85, 0.02, "#376A57");
    f.box(-1.08, 1.05, -0.07, 0.06, 0.06, 0.1, P.brass);
    const leaf = new Mesh(k.geometry(), mat.solid);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    leaf.position.set(DOOR.x + 0.6, 0.14, DOOR.z + 0.04);
    leaf.rotation.y = 1.2;
    scene.add(leaf);
  }

  /* ----- The banner: the team's name in its colours, drawn as text. ----- */
  const makeBanner = (name: string, family: string) => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 220;
    const g = c.getContext("2d");
    if (!g) return;
    g.fillStyle = "#22305A";
    g.fillRect(0, 0, 1024, 220);
    g.fillStyle = "#E9661F";
    g.fillRect(0, 168, 1024, 22);
    g.fillStyle = "#F3E8D2";
    g.fillRect(0, 196, 1024, 8);
    g.font = `400 118px ${family}, system-ui, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(name, 512, 92);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    const m = new Mesh(new PlaneGeometry(8, (8 * 220) / 1024), new MeshLambertMaterial({ map: t }));
    m.position.set(GYM.cx - 1.6, 5.0, GYM.z0 + 0.17);
    m.receiveShadow = true;
    m.userData.prop = "banner";
    scene.add(m);
    // on phones the scoreboard sits in the strip above the banner's top edge
    mark("gym-banner", m, 0, 0.86, 0.01);
  };

  await pause();

  /* ---------- The character: a painted miniature, never a likeness ---------- */
  type Outfit = { top: string; sleeve: string; fore: string; bottom: string; shin: string; shoe: string; pad: string | null; skin?: string; hair?: string };
  const OUTFITS: Record<"day" | "kit" | "team", Outfit> = {
    day: { top: P.orange, sleeve: P.orange, fore: P.orange, bottom: P.trousers, shin: P.trousers, shoe: P.cream, pad: null },
    kit: { top: P.orange, sleeve: P.orange, fore: P.skin, bottom: P.navy, shin: P.skin, shoe: P.white, pad: "#C9CDD3" },
    team: { top: P.navy, sleeve: P.navy, fore: "#B78462", bottom: P.navy, shin: "#B78462", shoe: P.white, pad: null, skin: "#B78462", hair: "#3A2C22" },
  };
  const part = (build: (f: Frame) => void, m: MeshLambertMaterial | MeshBasicMaterial = mat.solid) => {
    const k = new Kit();
    build(frame(k));
    const mesh = new Mesh(k.geometry(), m);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };
  const makeFigure = (outfitName: keyof typeof OUTFITS): Figure => {
    const o = OUTFITS[outfitName];
    const skin = o.skin ?? P.skin;
    const hair = o.hair ?? P.hair;
    const J = {} as Record<JointName, Group>;
    const g = (name: JointName, parent: Object3D, x = 0, y = 0, z = 0) => {
      const n = new Group();
      n.position.set(x, y, z);
      parent.add(n);
      J[name] = n;
      return n;
    };
    const root = new Group();
    const hips = g("hips", root, 0, 0.93, 0);
    hips.add(part((f) => f.cbox(0, 0, 0, 0.33, 0.2, 0.21, o.bottom)));
    const spine = g("spine", hips, 0, 0.07, 0);
    spine.add(part((f) => {
      f.geo(new CylinderGeometry(0.205, 0.17, 0.52, 6), o.top, M(0, 0.26, 0, Math.PI / 6, 0, 0, 1, 1, 0.64));
      f.cyl(0, 0.5, 0, 0.06, 0.09, skin, 6);
    }));
    const head = g("head", spine, 0, 0.575, 0);
    head.add(part((f) => {
      // a slightly big head, like a painted tabletop figure; no face
      f.ico(0, 0.15, 0, 0.152, skin, 1, 1.07);
      f.geo(new SphereGeometry(0.162, 9, 5, 0, Math.PI * 2, 0, Math.PI * 0.47), hair, M(0, 0.17, -0.018, 0, -0.46));
    }));
    for (const side of [-1, 1]) {
      const sd = side < 0 ? "L" : "R";
      const sh = g(`sh${sd}`, spine, side * 0.24, 0.45, 0);
      sh.add(part((f) => {
        f.ico(0, 0, 0, 0.075, o.sleeve, 0);
        f.ccyl(0, -0.15, 0, 0.056, 0.3, o.sleeve, 6, 0.06);
      }));
      const el = g(`el${sd}`, sh, 0, -0.3, 0);
      el.add(part((f) => {
        f.ccyl(0, -0.13, 0, 0.044, 0.27, o.fore, 6, 0.052);
        f.ico(0, -0.29, 0, 0.056, skin, 0);
      }));
      const hp = g(`hp${sd}`, hips, side * 0.095, -0.02, 0);
      hp.add(part((f) => f.ccyl(0, -0.22, 0, 0.066, 0.44, o.bottom, 6, 0.082)));
      const kn = g(`kn${sd}`, hp, 0, -0.44, 0);
      kn.add(part((f) => {
        f.ccyl(0, -0.21, 0, 0.05, 0.42, o.shin, 6, 0.064);
        if (o.pad) f.ccyl(0, -0.06, 0.01, 0.075, 0.13, o.pad, 6, 0.075);
        f.cbox(0, -0.44, 0.05, 0.12, 0.07, 0.27, o.shoe);
      }));
    }
    return { root, J };
  };

  const hero = { kit: makeFigure("kit"), day: makeFigure("day") };
  for (const f of Object.values(hero)) {
    f.root.visible = false;
    f.root.userData.prop = "him";
    scene.add(f.root);
  }
  // The laptop on his lap at home.
  const lapLaptop = part((f) => {
    f.box(0, 0, 0, 0.36, 0.02, 0.25, P.metal);
    f.geo(new BoxGeometry(0.36, 0.24, 0.014), P.metal, M(0, 0.12, -0.12, 0, -0.3));
  });
  const lapScreen = new Mesh(new PlaneGeometry(0.32, 0.2), new MeshBasicMaterial({ color: "#CFE6F2" }));
  lapScreen.position.set(0, 0.125, -0.111);
  lapScreen.rotation.x = -0.3;
  lapLaptop.add(lapScreen);
  lapLaptop.userData.prop = "laptop";
  // the back of the lid, which the camera sees
  mark("laptop", lapLaptop, 0, 0.1165, -0.1315);
  scene.add(lapLaptop);
  // The envelope (his CV), in his hand at the door, drawn unlit so it reads at night.
  const envelope = part((f) => {
    f.box(0, 0, 0, 0.32, 0.012, 0.22, "#EFE4CB");
    f.geo(new BufferGeometry().setFromPoints([V3(-0.16, 0.0135, -0.11), V3(0, 0.0135, 0.025), V3(0.16, 0.0135, -0.11)]), "#C9B68E");
  }, mat.glow);
  envelope.castShadow = false;
  envelope.userData.prop = "envelope";
  // the envelope's top, where its pin's stem ends
  mark("envelope", envelope, 0, 0.014, 0);
  scene.add(envelope);

  await pause();

  // Generic teammates in navy: no faces, no numbers, posed once and merged.
  for (const [x, z, ry] of [[GYM.cx - 2.6, -6.8, 0.2], [GYM.cx + 2.4, -6.6, -0.2], [GYM.cx - 3.0, -10.6, 0.25]]) {
    const f = makeFigure("team");
    f.root.position.set(x, 0.1, z);
    f.root.rotation.y = ry;
    applyPose(f, POSES.ready, POSES.stand, 0.45);
    ground(f);
    f.root.updateMatrixWorld(true);
    f.root.traverse((n) => {
      if (n instanceof Mesh) {
        const g = (n.geometry as BufferGeometry).clone();
        g.applyMatrix4(n.matrixWorld);
        K.solid.addRaw(g.attributes.position.array as Float32Array, g.attributes.color.array as Float32Array);
      }
    });
  }

  // Where he is in each place.
  const SPOTS: { fig: "day" | "kit"; p: Vector3; ry: number; pose: PoseName; seat?: boolean }[] = [
    { fig: "day", p: V3(SOFA.x + 0.25, 0.16 + 0.47 - 0.93, SOFA.z + 0.42), ry: 0, pose: "sofa", seat: true },
    { fig: "day", p: V3(CHAIR.x, 0.16 + 0.5 - 0.93, CHAIR.z - 0.02), ry: Math.PI, pose: "desk", seat: true },
    { fig: "kit", p: V3(GYM.cx, 0.1, -11.2), ry: 0, pose: "ready" },
    { fig: "day", p: V3(DOOR.x, 0.14, DOOR.z - 0.2), ry: Math.PI, pose: "door" },
  ];
  let heroAt = -1;
  const placeHero = (i: number) => {
    if (heroAt === i) return;
    heroAt = i;
    const s = SPOTS[i];
    hero.kit.root.visible = s.fig === "kit";
    hero.day.root.visible = s.fig === "day";
    const f = hero[s.fig];
    f.root.position.copy(s.p);
    f.root.rotation.set(0, s.ry, 0);
    applyPose(f, POSES[s.pose]);
    if (s.seat) f.J.hips.position.y = 0.93;
    else ground(f);
    f.root.updateMatrixWorld(true);
    lapLaptop.visible = i === 0;
    if (i === 0) {
      lapLaptop.position.set(s.p.x, s.p.y + 0.93 + 0.05, s.p.z + 0.34);
      lapLaptop.rotation.set(0, Math.PI, 0);
    }
    envelope.visible = i === 3;
    if (i === 3) {
      f.J.elR.localToWorld(w.set(0, -0.31, 0.04));
      envelope.position.copy(w);
      envelope.rotation.set(-Math.PI / 2 + 0.28, 0, 0.14);
    }
  };

  await pause();

  /* ---------- Static meshes ---------- */
  const solid = new Mesh(K.solid.geometry(), mat.solid);
  solid.castShadow = true;
  solid.receiveShadow = true;
  scene.add(solid);
  scene.add(new Mesh(K.glow.geometry(), mat.glow));
  scene.add(new Mesh(K.win.geometry(), mat.win));
  scene.add(new Mesh(K.lamp.geometry(), mat.lamp));
  const shade = new Mesh(K.shade.geometry(), mat.shade);
  shade.castShadow = true;
  scene.add(shade);
  const sweep = new Mesh(new PlaneGeometry(900, 900), new ShadowMaterial({ opacity: 0.16 }));
  sweep.rotation.x = -Math.PI / 2;
  sweep.position.y = -1.3;
  sweep.receiveShadow = true;
  scene.add(sweep);

  return {
    scene,
    mat,
    marks,
    devices,
    hero,
    placeHero,
    makeBanner,
    triangles: (K.solid.n + K.glow.n + K.win.n + K.lamp.n) / 3,
  };
}
