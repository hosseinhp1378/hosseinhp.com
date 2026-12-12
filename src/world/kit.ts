// The model's building blocks (DESIGN.md, section 5): one paint box, and kits
// that merge flat-shaded, vertex-coloured triangles into one buffer each.
import { BufferAttribute, BufferGeometry, Color, Euler, Matrix4, Quaternion, Vector3 } from "three";
import { BoxGeometry, CylinderGeometry, IcosahedronGeometry } from "three";

/** The paint box: every surface in the model is one of these, lit by the hour. */
export const P = {
  plaster: "#EEE5D5", plasterIn: "#F1EADF", ochre: "#D6A24C",
  pink: "#E3B4A0", oak: "#B98A5B", oakDark: "#8C6744", stone: "#CEC7B8",
  ink: "#1C2436", navy: "#22305A", cream: "#F3E8D2",
  teal: "#36897F", slate: "#466A7E", sage: "#8DA196", wallUp: "#E8E2D5",
  orange: "#E9661F", skin: "#C48B67", hair: "#2A201B", trousers: "#2C3446",
  device: "#2A2C33", device2: "#43464F", metal: "#C3C7CD", brass: "#C79A45",
  sofa: "#55788A", sofaLight: "#6A8D9E", green: "#2E5848", white: "#F5F2EB", grey: "#8A8F98",
  plinthTop: "#D7CFBF", plinthSide: "#1C2436", desk: "#EFECE6", deskLeg: "#7D828B", red: "#C8402B",
} as const;

const colors = new Map<string, Color>();
export function col(hex: string): Color {
  let c = colors.get(hex);
  if (!c) {
    c = new Color(hex);
    colors.set(hex, c);
  }
  return c;
}

export type Paint = string | readonly string[];

/** Collects triangles, each painted one colour, into one geometry. */
export class Kit {
  pos: Float32Array[] = [];
  col: Float32Array[] = [];
  n = 0;

  add(geo: BufferGeometry, color: Paint, m?: Matrix4): this {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    geo.dispose();
    if (m) g.applyMatrix4(m);
    const p = g.attributes.position.array as Float32Array;
    const n = p.length / 3;
    const c = new Float32Array(n * 3);
    const paint = (from: number, to: number, hex: string) => {
      const k = col(hex);
      for (let i = from; i < to; i++) {
        c[i * 3] = k.r;
        c[i * 3 + 1] = k.g;
        c[i * 3 + 2] = k.b;
      }
    };
    if (typeof color !== "string" && g.groups.length) {
      for (const gr of g.groups) paint(gr.start, gr.start + gr.count, color[gr.materialIndex ?? 0] ?? color[0]);
    } else paint(0, n, typeof color === "string" ? color : color[0]);
    this.pos.push(p);
    this.col.push(c);
    this.n += n;
    g.dispose();
    return this;
  }

  /** Adds triangles already in world space, with their colours. */
  addRaw(pos: Float32Array, color: Float32Array): void {
    this.pos.push(pos);
    this.col.push(color);
    this.n += pos.length / 3;
  }

  geometry(): BufferGeometry {
    const pos = new Float32Array(this.n * 3);
    const c = new Float32Array(this.n * 3);
    let o = 0;
    for (let i = 0; i < this.pos.length; i++) {
      pos.set(this.pos[i], o);
      c.set(this.col[i], o);
      o += this.pos[i].length;
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    g.setAttribute("color", new BufferAttribute(c, 3));
    g.computeVertexNormals();
    return g;
  }
}

const q = new Quaternion();
const e = new Euler();
const v = new Vector3();
const s = new Vector3();

/** A transform: position, then rotations (YXZ order), then scale. */
export function M(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = sx, sz = sx): Matrix4 {
  return new Matrix4().compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, "YXZ")), s.set(sx, sy, sz));
}

export type Frame = {
  kit: Kit;
  T: Matrix4;
  /** A box placed by its bottom centre. */
  box: (x: number, y: number, z: number, w: number, h: number, d: number, c: Paint, ry?: number, rx?: number, rz?: number) => void;
  /** A box placed by its centre. */
  cbox: (x: number, y: number, z: number, w: number, h: number, d: number, c: Paint, ry?: number, rx?: number, rz?: number) => void;
  cyl: (x: number, y: number, z: number, r: number, h: number, c: Paint, seg?: number, r2?: number, rx?: number, rz?: number, ry?: number) => void;
  ccyl: (x: number, y: number, z: number, r: number, h: number, c: Paint, seg?: number, r2?: number, rx?: number, rz?: number, ry?: number) => void;
  ico: (x: number, y: number, z: number, r: number, c: Paint, detail?: number, sy?: number) => void;
  geo: (g: BufferGeometry, c: Paint, m?: Matrix4) => void;
  sub: (m: Matrix4) => Frame;
};

/** Primitives placed inside an optional parent transform. */
export function frame(kit: Kit, T = new Matrix4()): Frame {
  const put = (geo: BufferGeometry, c: Paint, m: Matrix4) => {
    kit.add(geo, c, T.clone().multiply(m));
  };
  return {
    kit,
    T,
    box: (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => put(new BoxGeometry(w, h, d), c, M(x, y + h / 2, z, ry, rx, rz)),
    cbox: (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => put(new BoxGeometry(w, h, d), c, M(x, y, z, ry, rx, rz)),
    cyl: (x, y, z, r, h, c, seg = 8, r2 = r, rx = 0, rz = 0, ry = 0) => put(new CylinderGeometry(r2, r, h, seg), c, M(x, y + h / 2, z, ry, rx, rz)),
    ccyl: (x, y, z, r, h, c, seg = 8, r2 = r, rx = 0, rz = 0, ry = 0) => put(new CylinderGeometry(r2, r, h, seg), c, M(x, y, z, ry, rx, rz)),
    ico: (x, y, z, r, c, detail = 0, sy = 1) => put(new IcosahedronGeometry(r, detail), c, M(x, y, z, 0, 0, 0, 1, sy, 1)),
    geo: (g, c, m = new Matrix4()) => put(g, c, m),
    sub: (m) => frame(kit, T.clone().multiply(m)),
  };
}
