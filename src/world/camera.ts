// The camera (DESIGN.md, section 6): fitted per place, flown along authored
// paths, chasing the scroll on a critically damped spring, and on its own clock
// from the gym to the door.
import { PerspectiveCamera, Vector3 } from "three";
import { DEG, DOOR, GYM, V3 } from "./model";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export type Rect = { x0: number; y0: number; x1: number; y1: number };
type Stop = {
  target: Vector3;
  /** Compass direction from the target to the camera (0 north = -z, 90 east = +x). */
  bearing: number;
  elev: number;
  elevP?: number;
  fov: number;
  fovP?: number;
  keys: Vector3[];
  keysP?: Vector3[];
  /** The tall screens' framing (the P values) on phones held sideways too. */
  sidewaysP?: boolean;
  shadowR: number;
  padWide?: number;
  blur: number;
};

export const STOPS: Stop[] = [
  { target: V3(-6.5, 0, -3.2), bearing: 204, elev: 52, fov: 34, keys: [V3(-32.5, 0, -20), V3(19.6, 0, -20), V3(-32.5, 0, 13.6), V3(19.6, 0, 13.6), V3(-0.6, 7.6, -17.5), V3(17.4, 7.6, -17.5)], shadowR: 40, blur: 1.0 },
  { target: V3(-25.9, 1.1, 1.0), bearing: 202, elev: 23, fov: 40, keys: [V3(-29.1, 0.16, 0.3), V3(-22.8, 0.16, 0.3), V3(-29.1, 2.4, 0.15), V3(-22.8, 2.4, 0.15), V3(-28.6, 0.16, 1.75), V3(-22.75, 2.5, 2.4), V3(-23.0, 0.16, 2.2)], shadowR: 10, padWide: 1.3, blur: 0.8, elevP: 40 },
  { target: V3(-6.95, 1.05, -0.5), bearing: 168, elev: 30, fov: 40, keys: [V3(-8.35, 0.92, -1.0), V3(-5.85, 0.92, -1.0), V3(-8.35, 0.92, -0.15), V3(-5.85, 0.92, -0.1), V3(-7.05, 1.95, -0.85), V3(-7.1, 1.55, 0.45), V3(-8.2, 0.2, 0.6), V3(-5.9, 0.2, 0.6)], shadowR: 9, padWide: 1.22, blur: 0.7, elevP: 38 },
  // Behind and high above the server, on a long lens: the far court keeps its depth.
  // On a tall screen, and on a phone held sideways, it frames his half of the
  // court, lower and on a longer lens.
  { target: V3(GYM.cx, 0, -6.5), bearing: 180, elev: 43, elevP: 32, fovP: 20, fov: 28, keys: [V3(GYM.cx - 4.7, 0, GYM.fb - 0.4), V3(GYM.cx + 4.7, 0, GYM.fb - 0.4), V3(GYM.cx - 1.6, 5.85, GYM.z0), V3(GYM.cx - 5.6, 2.6, GYM.net), V3(GYM.cx + 5.6, 2.6, GYM.net), V3(GYM.cx + 0.35, 2.4, GYM.nb + 1.3), V3(GYM.cx - 4.6, 0, GYM.nb), V3(GYM.cx + 4.6, 0, GYM.nb)], keysP: [V3(GYM.cx - 4.6, 0, GYM.fb - 0.3), V3(GYM.cx + 4.6, 0, GYM.fb - 0.3), V3(GYM.cx - 3.4, 0, GYM.net), V3(GYM.cx + 3.4, 0, GYM.net), V3(GYM.cx, 1.9, -11.2)], sidewaysP: true, shadowR: 24, blur: 0.2 },
  { target: V3(DOOR.x + 0.35, 1.4, DOOR.z - 0.2), bearing: 350, elev: 7, fov: 38, keys: [V3(DOOR.x - 0.85, 0.12, DOOR.z - 0.55), V3(DOOR.x + 1.65, 0.12, DOOR.z - 0.55), V3(DOOR.x - 0.85, 3.4, DOOR.z), V3(DOOR.x + 1.65, 3.4, DOOR.z)], shadowR: 8, padWide: 1.2, blur: 0.55 },
];

// Each flight but the last is a cubic curve: it leaves its place backing out
// along the camera's line of sight (`out`, metres) and arrives pushing in along
// the next place's (`in`). `up1`/`up2` lift the handles, `side1` nudges the first.
type Path = { lead?: number; out?: number; in?: number; up1?: number; up2?: number; side1?: [number, number, number]; pull?: number };
const PATHS: Path[] = [
  { lead: 0.3, in: 10, up2: 3 },
  { out: 7, in: 7, up1: 3, up2: 3 },
  { out: 7, in: 10, up1: 7, up2: 9, side1: [2, 0, 7] },
  { pull: 0.42 },
];

export type Pose = { pos: Vector3; target: Vector3; f: number; cx: number; cy: number; fwd: Vector3; right: Vector3; up: Vector3; safe: Rect };
type Live = { pos: Vector3; target: Vector3; f: number; cx: number; cy: number };

/** Backs off from the target until every key point fits the free frame, centred (three passes). */
export function fitPose(stop: Stop, safe: Rect, W: number, H: number): Pose {
  const tall = W < H || (Boolean(stop.sidewaysP) && W < 1000 && H <= 500);
  const b = stop.bearing * DEG;
  const e = (tall && stop.elevP ? stop.elevP : stop.elev) * DEG;
  const dir = V3(Math.sin(b) * Math.cos(e), Math.sin(e), -Math.cos(b) * Math.cos(e));
  const fwd = dir.clone().negate();
  const right = new Vector3().crossVectors(fwd, V3(0, 1, 0)).normalize();
  const up = new Vector3().crossVectors(right, fwd).normalize();
  const f = Math.min(W, H) / 2 / Math.tan((((tall && stop.fovP) || stop.fov) * DEG) / 2);
  const cx = (safe.x0 + safe.x1) / 2;
  const cy = (safe.y0 + safe.y1) / 2;
  const keys = tall && stop.keysP ? stop.keysP : stop.keys;
  const target = stop.target.clone();
  const proj = (k: Vector3, pos: Vector3): [number, number] | null => {
    const d = k.clone().sub(pos);
    const z = d.dot(fwd);
    return z < 0.2 ? null : [cx + (f * d.dot(right)) / z, cy - (f * d.dot(up)) / z];
  };
  const fits = (dist: number) => {
    const pos = target.clone().addScaledVector(dir, dist);
    for (const k of keys) {
      const q = proj(k, pos);
      if (!q || q[0] < safe.x0 || q[0] > safe.x1 || q[1] < safe.y0 || q[1] > safe.y1) return false;
    }
    return true;
  };
  let dist = 400;
  for (let pass = 0; pass < 3; pass++) {
    let lo = 0.5;
    let hi = 600;
    for (let i = 0; i < 42; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) hi = mid;
      else lo = mid;
    }
    dist = hi;
    const pos = target.clone().addScaledVector(dir, dist);
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const k of keys) {
      const q = proj(k, pos);
      if (!q) continue;
      x0 = Math.min(x0, q[0]);
      x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]);
      y1 = Math.max(y1, q[1]);
    }
    const dx = (x0 + x1) / 2 - cx;
    const dy = (y0 + y1) / 2 - cy;
    target.addScaledVector(right, (dx / f) * dist).addScaledVector(up, (-dy / f) * dist);
  }
  dist *= (W >= 1000 ? stop.padWide : 1) ?? 1;
  return { pos: target.clone().addScaledVector(dir, dist), target, f, cx, cy, fwd, right, up, safe };
}

const bez = (p0: Vector3, p1: Vector3, p2: Vector3, p3: Vector3, t: number, out: Vector3) => {
  const u = 1 - t;
  return out.set(0, 0, 0).addScaledVector(p0, u * u * u).addScaledVector(p1, 3 * u * u * t).addScaledVector(p2, 3 * u * t * t).addScaledVector(p3, t * t * t);
};

// The gym-to-door flight: the heading turns at an even rate on the flight's clock,
// with a short ease at each end, the same in both directions.
const TURN_RAMP = 0.12;
const FLIGHT_BULGE = 0.45;
const FLIGHT_LIFT = 8;
const TURN_TABLE = (() => {
  const Pq = (s: number) => 10 * s ** 3 - 15 * s ** 4 + 6 * s ** 5;
  const r = TURN_RAMP;
  const G = (s: number) => (s < r ? (s * s) / (2 * r * (1 - r)) : s > 1 - r ? 1 - (1 - s) ** 2 / (2 * r * (1 - r)) : (s - r / 2) / (1 - r));
  const N = 256;
  const t = new Float32Array(N + 1);
  for (let i = 0; i <= N; i++) {
    let lo = 0;
    let hi = 1;
    for (let k = 0; k < 30; k++) {
      const m = (lo + hi) / 2;
      if (Pq(m) < i / N) lo = m;
      else hi = m;
    }
    t[i] = G((lo + hi) / 2);
  }
  return t;
})();
const turnAt = (e: number) => {
  const x = clamp(e, 0, 1) * 256;
  const i = Math.min(255, Math.floor(x));
  return TURN_TABLE[i] + (TURN_TABLE[i + 1] - TURN_TABLE[i]) * (x - i);
};

// The glide: far from its place the spring is softer (down to SOFT of its
// stiffness), so it eases out of its place instead of leaping.
const SOFT = 0.4;
const springShape = (x: number) => SOFT + (1 - SOFT) * (1 - Math.min(1, Math.abs(x)));
const SETTLE_WT = (() => {
  let x = -1;
  let v = 0;
  let t = 0;
  const dt = 1 / 600;
  while (Math.abs(x) > 0.004 && t < 20) {
    const wv = springShape(x);
    const e = Math.exp(-wv * dt);
    [x, v] = [(x + (v + wv * x) * dt) * e, (v - wv * (v + wv * x) * dt) * e];
    t += dt;
  }
  return t;
})();
const FLIGHT_T = 2.25;

export type Rig = ReturnType<typeof makeRig>;

export function makeRig() {
  let poses: Pose[] = [];
  const handles: { p1: Vector3; p2: Vector3; t1: Vector3; t2: Vector3 }[] = [];
  const glideT = [1.6, 1.4, 1.4, 1.4];
  const live: Live = { pos: new Vector3(), target: new Vector3(), f: 500, cx: 0, cy: 0 };
  const state = { u: 0, v: 0, uTarget: 0, origin: 0 };
  const fl = { on: false, t: 0, D: 0, c: [0, 0, 0, 0, 0, 0], to: 0, acc: 0 };
  const transit = { k: -1, w: 0 };
  const tb = new Vector3();

  const pathHandles = (i: number) => {
    if (handles[i]) return handles[i];
    const A = poses[i];
    const B = poses[i + 1];
    const path = PATHS[i];
    const backA = A.pos.clone().sub(A.target).normalize();
    const backB = B.pos.clone().sub(B.target).normalize();
    const p1 = path.lead ? A.pos.clone().lerp(B.pos, path.lead) : A.pos.clone().addScaledVector(backA, path.out ?? 0);
    const p2 = B.pos.clone().addScaledVector(backB, path.in ?? 0);
    p1.y += path.up1 ?? 0;
    p2.y += path.up2 ?? 0;
    if (path.side1) p1.add(V3(...path.side1));
    return (handles[i] = { p1, p2, t1: A.target.clone(), t2: B.target.clone() });
  };

  const flightPose = (A: Pose, B: Pose, e: number, out: Live) => {
    const fa = A.target.clone().sub(A.pos);
    const fb = B.target.clone().sub(B.pos);
    const yawA = Math.atan2(fa.x, -fa.z);
    const yawB = Math.atan2(fb.x, -fb.z);
    const pitchA = Math.atan2(fa.y, Math.hypot(fa.x, fa.z));
    const pitchB = Math.atan2(fb.y, Math.hypot(fb.x, fb.z));
    // the heading goes up, through east, from north to south
    let dYaw = yawB - yawA;
    while (dYaw < 1e-6) dYaw += 2 * Math.PI;
    while (dYaw > 2 * Math.PI) dYaw -= 2 * Math.PI;
    const g = turnAt(e);
    const yaw = yawA + dYaw * g;
    const pitch = lerp(pitchA, pitchB, g);
    const dist = lerp(fa.length(), fb.length(), g) + FLIGHT_BULGE * fa.length() * Math.sin(Math.PI * g);
    out.target.lerpVectors(A.target, B.target, g);
    out.target.y += FLIGHT_LIFT * Math.sin(Math.PI * g);
    out.pos.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(-dist).add(out.target);
  };

  // A fling that skips a place stays high through it.
  const transitLift = (u: number, out: Live) => {
    if (out !== live || transit.w <= 0 || transit.k < 1) return;
    const k = transit.k;
    const near = smooth(clamp(1 - Math.abs(u - k) / 0.6, 0, 1));
    if (near <= 0) return;
    const P0 = poses[k];
    const back = tb.copy(P0.pos).sub(P0.target).normalize();
    out.pos.addScaledVector(back, 6 * transit.w * near);
    out.pos.y += 3 * transit.w * near;
  };

  /** The camera's pose for u along the day: 0 the whole model, 1 home … 4 door. */
  const poseAt = (u: number, out: Live = live): Live => {
    const rest = (p: Pose) => {
      out.pos.copy(p.pos);
      out.target.copy(p.target);
      out.f = p.f;
      out.cx = p.cx;
      out.cy = p.cy;
      return out;
    };
    if (u <= 0) return rest(poses[0]);
    if (u >= 4) return rest(poses[4]);
    const i = Math.floor(u);
    const e = u - i;
    const A = poses[i];
    const B = poses[i + 1];
    if (i === 3) flightPose(A, B, e, out);
    else {
      const h = pathHandles(i);
      bez(A.pos, h.p1, h.p2, B.pos, e, out.pos);
      bez(A.target, h.t1, h.t2, B.target, e, out.target);
    }
    transitLift(u, out);
    // a pull-back in the middle of a move shows more of the model
    out.f = lerp(A.f, B.f, e) * (1 - (PATHS[i].pull ?? 0.18) * Math.sin(Math.PI * e));
    out.cx = lerp(A.cx, B.cx, e);
    out.cy = lerp(A.cy, B.cy, e);
    return out;
  };

  const setPoses = (next: Pose[]) => {
    poses = next;
    handles.length = 0;
    // each flight's time follows its length: the camera keeps a similar pace
    const c: Live = { pos: new Vector3(), target: new Vector3(), f: 1, cx: 0, cy: 0 };
    const len = [0, 0, 0, 0];
    for (let i = 0; i < 4; i++) {
      let prev: Vector3 | null = null;
      for (let k = 0; k <= 64; k++) {
        poseAt(i + k / 64, c);
        if (prev) len[i] += prev.distanceTo(c.pos);
        prev = c.pos.clone();
      }
    }
    const moves = len.slice(1);
    const lo = Math.min(...moves);
    const hi = Math.max(...moves);
    glideT[0] = 1.5;
    for (let i = 1; i < 4; i++) glideT[i] = hi > lo ? 1.25 + (0.6 * (len[i] - lo)) / (hi - lo) : 1.4;
  };

  const glide = (dt: number) => {
    const seg = clamp(Math.floor((state.u + state.uTarget) / 2), 0, 3);
    const x0 = state.u - state.uTarget;
    const v0 = state.v;
    const wv = (SETTLE_WT / glideT[seg]) * springShape(x0);
    // the exact step of a critically damped spring over dt, so a slow frame never makes it jump
    const e = Math.exp(-wv * dt);
    const x = (x0 + (v0 + wv * x0) * dt) * e;
    const v = (v0 - wv * (v0 + wv * x0) * dt) * e;
    // a new target behind the camera's momentum: stop on it, never sail past
    if (x0 * x < 0) {
      state.u = state.uTarget;
      state.v = 0;
      return;
    }
    state.u = state.uTarget + x;
    state.v = v;
  };

  const flightPlan = (to: number, D: number) => {
    const u0 = state.u;
    const v0 = state.v;
    const a0 = fl.on ? fl.acc : 0;
    const h = to - u0;
    fl.c = [u0, v0, a0 / 2, (20 * h - 12 * v0 * D - 3 * a0 * D * D) / (2 * D ** 3), (-30 * h + 16 * v0 * D + 3 * a0 * D * D) / (2 * D ** 4), (12 * h - 6 * v0 * D - a0 * D * D) / (2 * D ** 5)];
    Object.assign(fl, { on: true, t: 0, D, to });
  };
  const flightAt = (t: number) => {
    const [c0, c1, c2, c3, c4, c5] = fl.c;
    return c0 + t * (c1 + t * (c2 + t * (c3 + t * (c4 + t * c5))));
  };
  const flightOvershoots = () => {
    const side = Math.sign(fl.to - fl.c[0]);
    for (let k = 1; k <= 24; k++) if (side * (flightAt((fl.D * k) / 24) - fl.to) > 1e-4) return true;
    return false;
  };
  const flight = (dt: number) => {
    const to = state.uTarget > state.u ? 4 : state.uTarget < state.u ? 3 : state.uTarget;
    if (!fl.on || fl.to !== to) {
      let D = Math.max(0.6, FLIGHT_T * Math.sqrt(Math.abs(to - state.u)));
      flightPlan(to, D);
      for (let k = 0; k < 8 && flightOvershoots(); k++) {
        D *= 1.25;
        flightPlan(to, D);
      }
    }
    fl.t = Math.min(fl.D, fl.t + dt);
    const [, c1, c2, c3, c4, c5] = fl.c;
    const t = fl.t;
    state.u = flightAt(t);
    state.v = c1 + t * (2 * c2 + t * (3 * c3 + t * (4 * c4 + t * 5 * c5)));
    fl.acc = 2 * c2 + t * (6 * c3 + t * (12 * c4 + t * 20 * c5));
    if (fl.t >= fl.D) {
      state.u = fl.to;
      state.v = 0;
      fl.on = false;
      fl.acc = 0;
    }
  };
  const transitStep = (dt: number) => {
    const lo = Math.min(state.origin, state.uTarget);
    const hi = Math.max(state.origin, state.uTarget);
    let k = -1;
    for (let p = Math.ceil(lo + 1e-6); p < hi - 1e-6; p++) if (Math.abs(state.u - p) < 0.6) k = p;
    if (k >= 1) transit.k = k;
    transit.w += ((k >= 1 ? 1 : 0) - transit.w) * (1 - Math.exp(-dt / 0.15));
    if (transit.w < 1e-3 && k < 1) transit.w = 0;
  };

  /** One step of travel: the flight's own clock between the gym and the door, the spring elsewhere. Returns whether it moved. */
  const step = (dt: number): boolean => {
    const d = state.uTarget - state.u;
    if (Math.abs(d) <= 0.001 && Math.abs(state.v) <= 0.008 && transit.w <= 0.002) {
      state.u = state.uTarget;
      state.v = 0;
      fl.on = false;
      state.origin = state.u;
      return false;
    }
    if (state.u >= 3 - 1e-9 && state.uTarget >= 3 - 1e-9) flight(dt);
    else {
      fl.on = false;
      glide(dt);
    }
    transitStep(dt);
    return true;
  };

  /** Jumps straight to the target (a cut). */
  const cut = (to: number) => {
    state.u = to;
    state.v = 0;
    fl.on = false;
    transit.w = 0;
    state.origin = to;
  };

  const crossesFlight = () => Math.min(state.u, state.uTarget) < 3 - 1e-6 && Math.max(state.u, state.uTarget) > 3 + 1e-6;

  /** Places the camera: the pose, then a principal-point shift that centres the place without turning. */
  const apply = (c: PerspectiveCamera, W: number, H: number, p: Live = live) => {
    c.position.copy(p.pos);
    c.up.set(0, 1, 0);
    c.lookAt(p.target);
    c.aspect = W / H;
    c.fov = (2 * Math.atan(H / 2 / p.f)) / DEG;
    c.updateProjectionMatrix();
    const el = c.projectionMatrix.elements;
    el[8] = 1 - (2 * p.cx) / W;
    el[9] = (2 * p.cy) / H - 1;
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.updateMatrixWorld();
  };

  const lerpStops = (u: number, key: "shadowR" | "blur") => {
    const i = clamp(Math.floor(u), 0, 3);
    const t = clamp(u - i, 0, 1);
    return lerp(STOPS[i][key], STOPS[Math.min(4, i + 1)][key], smoother(t));
  };

  return {
    state,
    live,
    get poses() {
      return poses;
    },
    setPoses,
    poseAt,
    step,
    cut,
    crossesFlight,
    apply,
    lerpStops,
  };
}
