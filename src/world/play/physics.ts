// The gym's ball (CONSTRAINTS.md, Physics): a point mass with air drag and
// Magnus lift, stepped at a fixed 1/240 s. It's the feel test's engine
// (.private/concepts/storyboard-scenarios.html), with the libero added.
//
// Court coordinates, in metres, from the server's side: x across the court
// (-4.5 to 4.5, + to the server's right), y up, z from the server's baseline (0)
// past the net (9) to the far baseline (18).
//
// No randomness: a float serve's wobble takes its phase from the gesture, so the
// same gesture always gives the same flight.

export type Vec3 = { x: number; y: number; z: number };

export const G = 9.81;
export const STEP = 1 / 240;
/** Ball radius. */
export const R = 0.105;
export const COURT = { halfW: 4.5, net: 9, far: 18, netTop: 2.43 } as const;
/** Where the server stands, behind the baseline. */
export const SERVER_Z = -1.3;
/**
 * The shortest first bounce that can clear the net: closer than this, even a
 * lob comes down through the net plane below the tape.
 */
export const MIN_DEPTH = 10.1;

const KD = 0.0195; // quadratic air drag, per metre
const KM = 0.0075; // Magnus lift
const BOUNCE = 0.5;
const FRICTION = 0.72;

const v3 = (x = 0, y = 0, z = 0): Vec3 => ({ x, y, z });

/** What a serve of power p (0 to 1) aims for. */
export type ServeSpec = {
  /** Target depth: where the first bounce should land, along z. */
  depth: number;
  /** Topspin, in rad/s. */
  top: number;
  /** Side-to-side wobble of a float serve, in m/s². */
  wobble: number;
  contactY: number;
  /** The highest the ball may cross the net: it skims as low as this allows. */
  netClear: number;
};

export function serveSpec(p: number): ServeSpec {
  return {
    depth: 8.4 + 11.6 * p,
    top: 30 * p * p,
    wobble: p < 0.45 ? 1.4 * (1 - p / 0.45) : 0,
    contactY: 2.42 + 0.55 * p,
    netClear: COURT.netTop + R + 0.25 + 0.25 * (1 - p),
  };
}

export function contactPoint(p: number): Vec3 {
  return v3(0.3, serveSpec(p).contactY, SERVER_Z + 0.3);
}

export type ServePlan = {
  p: number;
  yaw: number;
  side: number;
  spec: ServeSpec;
  contact: Vec3;
  velocity: Vec3;
  spin: Vec3;
  /** Launch speed in m/s, and the elevation in radians. */
  speed: number;
  elevation: number;
  /** Where the solver aims the first bounce. */
  aim: { x: number; z: number };
  /** Phase of the float wobble, from the gesture. */
  phase: number;
};

// Flight in the vertical plane of the shot, for the solver: s is the ground
// distance along the shot, top the topspin.
function flyPlanar(y0: number, speed: number, el: number, top: number, sNet: number) {
  let y = y0;
  let s = 0;
  let vy = speed * Math.sin(el);
  let vs = speed * Math.cos(el);
  let netY: number | null = null;
  for (let t = 0; t < 4; t += STEP) {
    const sp = Math.hypot(vy, vs);
    vy += (-G - KD * sp * vy - KM * top * vs) * STEP;
    vs += (-KD * sp * vs + KM * top * vy) * STEP;
    const ps = s;
    const py = y;
    y += vy * STEP;
    s += vs * STEP;
    if (ps < sNet && s >= sNet) netY = py + ((y - py) * (sNet - ps)) / (s - ps);
    if (y <= R) return { s, netY };
  }
  return null;
}

// A small, stable hash of the gesture: the float wobble's phase.
function gesturePhase(p: number, yaw: number, side: number): number {
  const h = Math.sin(p * 12.9898 + yaw * 78.233 + side * 37.719) * 43758.5453;
  return (h - Math.floor(h)) * Math.PI * 2;
}

const plans = new Map<string, ServePlan>();

/**
 * The solver: power sets the target depth, and it picks the speed and the
 * elevation that land the first bounce there while clearing the net as low as
 * the spec allows. Yaw (radians, + to the right) aims, and side spin bends.
 */
export function servePlan(power: number, yaw: number, side = 0): ServePlan {
  const p = Math.round(Math.min(1, Math.max(0, power)) * 100) / 100;
  const y = Math.round(Math.min(0.4, Math.max(-0.4, yaw)) / 0.004) * 0.004;
  const sd = Math.round(side * 10) / 10;
  const key = `${p}|${y}|${sd}`;
  const cached = plans.get(key);
  if (cached) return cached;

  const spec = serveSpec(p);
  const c = contactPoint(p);
  const cosY = Math.cos(y);
  const sNet = (COURT.net - c.z) / cosY;
  const sTarget = (spec.depth - c.z) / cosY;
  const speedFor = (el: number) => {
    let lo = 3;
    let hi = 45;
    for (let i = 0; i < 22; i++) {
      const m = (lo + hi) / 2;
      const r = flyPlanar(c.y, m, el, spec.top, sNet);
      if (r && r.s < sTarget) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  };

  let el: number;
  let speed: number;
  if (spec.depth < MIN_DEPTH) {
    // Too weak to get over: a flat, soft serve that drops short or into the net.
    el = (4 * Math.PI) / 180;
    speed = 9 + 20 * p;
  } else {
    let lo = (-5 * Math.PI) / 180;
    let hi = (65 * Math.PI) / 180;
    for (let i = 0; i < 20; i++) {
      const e = (lo + hi) / 2;
      const r = flyPlanar(c.y, speedFor(e), e, spec.top, sNet);
      if (r && r.netY !== null && r.netY < spec.netClear) lo = e;
      else hi = e;
    }
    el = (lo + hi) / 2;
    speed = speedFor(el);
  }

  const plan: ServePlan = {
    p,
    yaw: y,
    side: sd,
    spec,
    contact: c,
    velocity: v3(speed * Math.cos(el) * Math.sin(y), speed * Math.sin(el), speed * Math.cos(el) * Math.cos(y)),
    spin: v3(spec.top * Math.cos(y), sd, -spec.top * Math.sin(y)),
    speed,
    elevation: el,
    aim: { x: c.x + Math.tan(y) * (spec.depth - c.z), z: spec.depth },
    phase: gesturePhase(p, y, sd),
  };
  if (plans.size > 600) plans.clear();
  plans.set(key, plan);
  return plan;
}

type Ball = { p: Vec3; v: Vec3; w: Vec3; wobble: number; phase: number; t: number; bounces: number; rest: boolean };

function stepBall(b: Ball): void {
  if (b.rest) return;
  if (b.p.y <= R + 1e-4 && b.v.y === 0) {
    // Rolling: friction slows it to a stop.
    const h = Math.hypot(b.v.x, b.v.z);
    const dec = Math.min(h, 3.4 * STEP);
    if (h > 0) {
      b.v.x -= (b.v.x / h) * dec;
      b.v.z -= (b.v.z / h) * dec;
    }
    b.p.x += b.v.x * STEP;
    b.p.z += b.v.z * STEP;
    b.t += STEP;
    if (h < 0.05) b.rest = true;
    return;
  }
  const s = Math.hypot(b.v.x, b.v.y, b.v.z);
  const mx = b.w.y * b.v.z - b.w.z * b.v.y;
  const my = b.w.z * b.v.x - b.w.x * b.v.z;
  const mz = b.w.x * b.v.y - b.w.y * b.v.x;
  let ax = -KD * s * b.v.x + KM * mx;
  let ay = -G - KD * s * b.v.y + KM * my;
  const az = -KD * s * b.v.z + KM * mz;
  if (b.wobble) {
    ax += b.wobble * Math.sin(b.t * 8.5 + b.phase);
    ay += b.wobble * 0.45 * Math.sin(b.t * 12.7 + b.phase * 1.9);
  }
  b.v.x += ax * STEP;
  b.v.y += ay * STEP;
  b.v.z += az * STEP;
  b.p.x += b.v.x * STEP;
  b.p.y += b.v.y * STEP;
  b.p.z += b.v.z * STEP;
  b.t += STEP;
  if (b.p.y < R && b.v.y < 0) {
    b.p.y = R;
    b.v.y = Math.abs(b.v.y) < 1.1 ? 0 : -b.v.y * BOUNCE;
    b.v.x *= FRICTION;
    b.v.z *= FRICTION;
    b.w = v3(b.w.x * 0.4, b.w.y * 0.4, b.w.z * 0.4);
    b.wobble = 0;
    b.bounces++;
  }
}

/** The libero (WORLD.md): he reads the ball and moves to it, with a human reaction time and reach. */
export const LIBERO = {
  home: { x: 0, z: 15.7 },
  /** Seconds after the serve before he moves. */
  reaction: 0.32,
  /** Running speed, m/s. */
  speed: 4.2,
  /** How far his platform reaches from where he stands. */
  reach: 0.95,
  /** Extra reach when he dives for a low ball. */
  dive: 0.5,
  /** Forearm height for a dig, and the lowest ball he can still dive under. */
  digY: 0.8,
  diveY: 0.25,
} as const;

export type OutcomeKind = "dig" | "ace" | "net" | "short" | "outLong" | "outWide";

export type Rally = {
  plan: ServePlan;
  /** Ball positions at every step, from contact. */
  frames: Vec3[];
  outcome: OutcomeKind;
  /** Out by this many metres, for the out outcomes. */
  by: number;
  /** Where the ball first lands, or is dug. */
  at: Vec3;
  /** Seconds from contact until the outcome is decided. */
  decidedAt: number;
  /** The libero's run: where to, and when he starts and stops. */
  run: { to: { x: number; z: number }; start: number; end: number; dive: boolean };
};

const dist2 = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

/** The serve, played out: the flight, the net, the bounce and the libero. */
export function playServe(plan: ServePlan): Rally {
  const b: Ball = {
    p: { ...plan.contact },
    v: { ...plan.velocity },
    w: { ...plan.spin },
    wobble: plan.spec.wobble,
    phase: plan.phase,
    t: 0,
    bounces: 0,
    rest: false,
  };
  const frames: Vec3[] = [{ ...b.p }];
  let outcome: OutcomeKind | null = null;
  let by = 0;
  let at = { ...b.p };
  let decidedAt = 0;
  let netX: number | null = null;

  // The flight up to the first bounce.
  while (b.bounces === 0 && b.t < 4) {
    const prev = { ...b.p };
    stepBall(b);
    if (netX === null && prev.z < COURT.net && b.p.z >= COURT.net) {
      const f = (COURT.net - prev.z) / (b.p.z - prev.z);
      const ny = prev.y + (b.p.y - prev.y) * f;
      netX = prev.x + (b.p.x - prev.x) * f;
      if (Math.abs(netX) <= COURT.halfW + R && ny < COURT.netTop + R * 0.3) {
        // Into the net: it drops at the net.
        b.p.z = COURT.net - 0.12;
        b.v = v3(b.v.x * 0.25, Math.min(b.v.y, 0) * 0.3, -Math.abs(b.v.z) * 0.12);
        b.w = v3();
        b.wobble = 0;
        outcome = "net";
        at = { ...b.p };
        decidedAt = b.t;
      } else if (Math.abs(netX) <= COURT.halfW + R && ny < COURT.netTop + R) {
        // Off the tape: it pops up and dribbles over.
        b.v = v3(b.v.x * 0.6, Math.abs(b.v.y) * 0.25 + 0.9, b.v.z * 0.45);
      }
    }
    frames.push({ ...b.p });
  }

  const land = { ...b.p };
  const run: Rally["run"] = { to: { ...LIBERO.home }, start: LIBERO.reaction, end: LIBERO.reaction, dive: false };

  if (!outcome) {
    const wide = Math.max(Math.abs(land.x) - COURT.halfW, netX === null ? 0 : Math.abs(netX) - COURT.halfW - R);
    if (land.z < COURT.net) {
      outcome = "short";
    } else if (land.z > COURT.far + R || wide > 0) {
      const long = land.z - COURT.far;
      outcome = long >= wide ? "outLong" : "outWide";
      by = Math.max(0.1, Math.round(Math.max(long, wide) * 10) / 10);
    }
    if (outcome) {
      at = land;
      decidedAt = b.t;
    }
  }

  if (!outcome) {
    // In: can he get to it? He reads the flight at once; the race is his
    // reaction, speed and reach against the ball's time.
    const reachAt = (y: number) => {
      for (let i = 1; i < frames.length; i++) {
        const a = frames[i - 1];
        const c = frames[i];
        if (c.z > COURT.net && a.y >= y && c.y < y) return { p: c, t: i * STEP };
      }
      return { p: frames[frames.length - 1], t: (frames.length - 1) * STEP };
    };
    const dig = reachAt(LIBERO.digY);
    const low = reachAt(LIBERO.diveY);
    const can = (target: { p: Vec3; t: number }, reach: number) =>
      dist2(LIBERO.home, target.p) - reach <= LIBERO.speed * Math.max(0, target.t - LIBERO.reaction);
    const toward = (target: Vec3, reach: number) => {
      const d = dist2(LIBERO.home, target);
      const k = d > reach ? (d - reach) / d : 0;
      return { x: LIBERO.home.x + (target.x - LIBERO.home.x) * k, z: LIBERO.home.z + (target.z - LIBERO.home.z) * k };
    };
    if (can(dig, LIBERO.reach) || can(low, LIBERO.reach + LIBERO.dive)) {
      const first = can(dig, LIBERO.reach);
      const target = first ? dig : low;
      outcome = "dig";
      at = { ...target.p };
      decidedAt = target.t;
      run.to = toward(target.p, first ? LIBERO.reach : LIBERO.reach + LIBERO.dive);
      run.dive = !first;
      run.end = LIBERO.reaction + dist2(LIBERO.home, run.to) / LIBERO.speed;
      // The pass: up off his forearms, towards the setter's spot by the net.
      const stop = Math.round(target.t / STEP);
      frames.length = stop + 1;
      b.p = { ...target.p };
      const setter = { x: 1, z: 11.4 };
      const T = 1.25;
      b.v = v3((setter.x - b.p.x) / T, 0.5 * G * T + (2.2 - b.p.y) / T, (setter.z - b.p.z) / T);
      b.w = v3();
      b.wobble = 0;
      b.bounces = 0;
      b.rest = false;
    } else {
      outcome = "ace";
      at = land;
      decidedAt = b.t;
      // He still goes for it, and arrives late.
      run.to = toward(low.p, LIBERO.reach + LIBERO.dive);
      run.dive = true;
      run.end = LIBERO.reaction + dist2(LIBERO.home, run.to) / LIBERO.speed;
    }
  }

  // Play the ball out until it rests, or for at most three more seconds.
  const until = b.t + 3;
  while (!b.rest && b.t < until) {
    stepBall(b);
    frames.push({ ...b.p });
  }

  return { plan, frames, outcome: outcome ?? "ace", by, at, decidedAt, run };
}

/** Where the serve's first bounce lands if nobody touches it. */
export function firstBounce(plan: ServePlan): Vec3 {
  const b: Ball = { p: { ...plan.contact }, v: { ...plan.velocity }, w: { ...plan.spin }, wobble: plan.spec.wobble, phase: plan.phase, t: 0, bounces: 0, rest: false };
  while (b.bounces === 0 && b.t < 4) stepBall(b);
  return { ...b.p };
}

/** The flight up to the net, for the aim preview: a point every 12 steps. */
export function previewToNet(plan: ServePlan): Vec3[] {
  const b: Ball = { p: { ...plan.contact }, v: { ...plan.velocity }, w: { ...plan.spin }, wobble: 0, phase: 0, t: 0, bounces: 0, rest: false };
  const pts: Vec3[] = [];
  for (let i = 0; i < 960 && b.p.z < COURT.net && b.bounces === 0; i++) {
    stepBall(b);
    if (i % 12 === 0) pts.push({ ...b.p });
  }
  return pts;
}
