// The gym's play (WORLD.md, stop 3): the visitor serves, the libero tries to
// dig it, and the outcome opens content. The flight comes from the physics in
// ./play/physics; this file draws it and wires the controls.
//
// Controls, as Hossein chose them at the Phase 3 gate (2026-12-13):
//   - the court: touch where to aim, hold to power up, let go to serve;
//   - the ball: flick it up;
//   - the keyboard: arrows aim, hold Space and let go; Enter serves at middle power.
import {
  CircleGeometry,
  Color,
  BufferAttribute,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  RingGeometry,
  Vector3,
  type MeshLambertMaterial,
  type Scene,
} from "three";
import { col, P } from "./kit";
import { GYM, POSES, applyPose, ground, type Figure } from "./model";
import type { Pose } from "./camera";
import { LIBERO, R, contactPoint, playServe, previewToNet, servePlan, type OutcomeKind, type Rally, type Vec3 } from "./play/physics";
import type { Cue } from "@/sound/bus";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** The court floor's height in the model. */
const FLOOR_Y = 0.106;
/** The ball is drawn larger than life so it reads on a phone. */
const BALL_R = 0.22;
const MAX_YAW = 0.4;

export type GymCopy = Record<OutcomeKind, string>;

export type GymContext = {
  scene: Scene;
  solid: MeshLambertMaterial;
  libero: Figure;
  stage: HTMLElement;
  court: HTMLButtonElement;
  handle: HTMLElement;
  outcome: HTMLElement;
  result: HTMLElement;
  scoreLine: HTMLElement;
  aces: HTMLElement;
  digs: HTMLElement;
  /** Hidden blocks with the dig and ace results, in content order: each result is a copy of one. */
  hardProblems: HTMLElement[];
  lessons: HTMLElement[];
  copy: GymCopy;
  /** The gym's camera at rest, for turning a touch into a spot on the floor. */
  gymPose: () => Pose | undefined;
  /** True only while the camera rests on the gym. */
  atGym: () => boolean;
  reduced: () => boolean;
  /** Adds a step to the frame loop; it runs until it returns false. */
  animate: (step: (dt: number) => boolean) => void;
  /** A sound from the play, when sound is on (src/sound/bus.ts). */
  sound: (kind: Cue, delay?: number) => void;
};

/** The sound an outcome makes as it's decided: the dig, or the ball on the floor (the net has none, as on the board). */
const outcomeCue = (kind: OutcomeKind): Cue | null => (kind === "dig" ? "dig" : kind === "net" ? null : "floor");

/** Court coordinates (./play/physics) to the model's. */
const toWorld = (p: Vec3, out = new Vector3()) => out.set(GYM.cx + p.x, FLOOR_Y + (p.y - R) + BALL_R, GYM.nb - p.z);

export function makeGym(ctx: GymContext) {
  const { scene } = ctx;

  // The ball: an icosahedron painted in the world's ball panels.
  const ball = (() => {
    const g = new IcosahedronGeometry(BALL_R, 1);
    const p = g.attributes.position.array as Float32Array;
    const c = new Float32Array(p.length);
    const paint = [col(P.cream), col(P.navy), col(P.orange)];
    for (let i = 0; i < p.length; i += 9) {
      const cx = (p[i] + p[i + 3] + p[i + 6]) / 3;
      const cy = (p[i + 1] + p[i + 4] + p[i + 7]) / 3;
      const cz = (p[i + 2] + p[i + 5] + p[i + 8]) / 3;
      const k = Math.abs(cy) > BALL_R * 0.55 ? 0 : Math.floor((Math.atan2(cz, cx) + Math.PI) / ((Math.PI * 2) / 3));
      const cc = paint[k % 3];
      for (let j = 0; j < 9; j += 3) {
        c[i + j] = cc.r;
        c[i + j + 1] = cc.g;
        c[i + j + 2] = cc.b;
      }
    }
    g.setAttribute("color", new BufferAttribute(c, 3));
    g.computeVertexNormals();
    const m = new Mesh(g, ctx.solid);
    m.castShadow = true;
    return m;
  })();
  const shadow = new Mesh(new CircleGeometry(BALL_R * 1.15, 18), new MeshBasicMaterial({ color: "#05070C", transparent: true, opacity: 0.4, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  const ring = new Mesh(new RingGeometry(0.46, 0.6, 40), new MeshBasicMaterial({ color: "#FBF4E4", transparent: true, opacity: 0.95, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  // The flight to the net, while aiming: a dot every twelve steps.
  const dots = new InstancedMesh(new IcosahedronGeometry(0.06, 0), new MeshBasicMaterial({ color: new Color("#FBF4E4") }), 24);
  dots.count = 0;
  dots.frustumCulled = false;
  scene.add(ball, shadow, ring, dots);

  const home = new Vector3(GYM.cx + LIBERO.home.x, 0.1, GYM.nb - LIBERO.home.z);
  const play = {
    yaw: 0.12,
    power: 0.45,
    charging: false,
    chargeFrom: 0,
    rally: null as Rally | null,
    t: 0,
    shown: false,
    aces: 0,
    digs: 0,
    hp: 0,
    ls: 0,
    lastServeAt: -Infinity,
  };

  const placeShadow = () => {
    const b = ball.position;
    shadow.position.set(b.x, FLOOR_Y + 0.01, b.z);
    const h = Math.max(0, b.y - BALL_R - FLOOR_Y);
    shadow.scale.setScalar(1 + h * 0.06);
    (shadow.material as MeshBasicMaterial).opacity = clamp(0.46 - h * 0.035, 0.12, 0.46);
  };

  const m4 = new Matrix4();
  const tmp = new Vector3();
  const showAim = (visible: boolean) => {
    const plan = servePlan(play.power, play.yaw);
    ring.visible = visible;
    toWorld({ x: plan.aim.x, y: R, z: plan.aim.z }, tmp);
    ring.position.set(tmp.x, FLOOR_Y + 0.012, tmp.z);
    if (!visible) {
      dots.count = 0;
      return;
    }
    const pts = previewToNet(plan);
    dots.count = Math.min(24, pts.length);
    for (let i = 0; i < dots.count; i++) {
      toWorld(pts[i], tmp);
      dots.setMatrixAt(i, m4.makeTranslation(tmp.x, tmp.y - BALL_R + 0.06, tmp.z));
    }
    dots.instanceMatrix.needsUpdate = true;
  };

  const restLibero = () => {
    ctx.libero.root.position.copy(home);
    ctx.libero.root.rotation.y = 0;
    applyPose(ctx.libero, POSES.ready);
    ground(ctx.libero);
  };

  /** The ball back in the server's hand, him back on his spot. */
  const rest = () => {
    play.rally = null;
    toWorld(contactPoint(play.power), ball.position);
    ball.rotation.set(0, 0, 0);
    placeShadow();
    showAim(false);
    restLibero();
  };

  const say = (kind: OutcomeKind, by: number) => {
    const line = ctx.copy[kind].replace("{distance}", by.toFixed(1));
    ctx.outcome.textContent = line;
    // the same line on the scoreboard, where your eyes are (the words below speak it)
    ctx.scoreLine.textContent = line;
    ctx.result.replaceChildren();
    ctx.result.hidden = true;
    if (kind === "dig" || kind === "ace") {
      const list = kind === "dig" ? ctx.hardProblems : ctx.lessons;
      const i = kind === "dig" ? play.hp++ : play.ls++;
      const t = list[i % list.length];
      if (t) {
        ctx.result.append(...[...t.childNodes].map((n) => n.cloneNode(true)));
        ctx.result.hidden = false;
      }
      if (kind === "dig") play.digs++;
      else play.aces++;
    }
    ctx.aces.textContent = String(play.aces);
    ctx.digs.textContent = String(play.digs);
  };

  const liberoAt = (r: Rally, t: number) => {
    const fig = ctx.libero;
    const { run } = r;
    const to = new Vector3(GYM.cx + run.to.x, 0.1, GYM.nb - run.to.z);
    const k = run.end > run.start ? smooth(clamp((t - run.start) / (run.end - run.start), 0, 1)) : 0;
    fig.root.position.lerpVectors(home, to, k);
    // he faces the server as he moves
    fig.root.rotation.y = Math.atan2(GYM.cx - fig.root.position.x, GYM.nb + 1.3 - fig.root.position.z) * 0.6;
    const moving = r.outcome === "dig" || r.outcome === "ace";
    const near = moving ? smooth(clamp((t - run.start) / Math.max(0.05, run.end - run.start) * 1.8 - 0.8, 0, 1)) : 0;
    applyPose(fig, POSES.ready, run.dive ? POSES.reach : POSES.dig, near);
    ground(fig);
  };

  const step = (dt: number): boolean => {
    const r = play.rally;
    if (!r) return false;
    play.t += dt;
    const i = clamp(Math.floor(play.t * 240), 0, r.frames.length - 1);
    toWorld(r.frames[i], ball.position);
    ball.rotation.x -= dt * 9;
    placeShadow();
    liberoAt(r, play.t);
    // his sneakers, on each seventh of a second while he runs for it
    const running = (r.outcome === "dig" || r.outcome === "ace") && play.t > r.run.start && play.t < r.run.end;
    if (running && Math.floor(play.t * 7) !== Math.floor((play.t - dt) * 7)) ctx.sound("squeak");
    if (!play.shown && play.t >= r.decidedAt) {
      play.shown = true;
      say(r.outcome, r.by);
      const kind = outcomeCue(r.outcome);
      if (kind) ctx.sound(kind);
    }
    // a little rest after the ball stops, then back to the start
    if (play.t > r.frames.length / 240 + 1.2) {
      rest();
      return false;
    }
    return true;
  };

  /** Serves with the current power and aim. */
  const serve = (power = play.power, yaw = play.yaw, side = 0) => {
    play.charging = false;
    if (!ctx.atGym()) {
      showAim(false);
      return;
    }
    play.lastServeAt = performance.now();
    const rally = playServe(servePlan(power, yaw, side));
    ctx.sound("serve");
    play.rally = rally;
    play.t = 0;
    play.shown = false;
    ctx.outcome.textContent = "";
    ctx.scoreLine.textContent = "";
    showAim(false);
    if (ctx.reduced()) {
      // No flight: the ball shows where it lands, or where he meets it.
      toWorld(rally.at, ball.position);
      placeShadow();
      liberoAt(rally, rally.run.end + 1);
      play.shown = true;
      say(rally.outcome, rally.by);
      const kind = outcomeCue(rally.outcome);
      if (kind) ctx.sound(kind, 0.2);
      play.rally = null;
      ctx.animate(() => false);
      return;
    }
    ctx.animate(step);
  };

  // Power swings 0 to 1 and back while held: the ring travels with it.
  const charge = (): boolean => {
    if (!play.charging) return false;
    if (!ctx.atGym()) {
      play.charging = false;
      showAim(false);
      return false;
    }
    const ph = ((performance.now() - play.chargeFrom) / 900) % 2;
    play.power = ph < 1 ? ph : 2 - ph;
    showAim(true);
    return true;
  };
  const startCharge = () => {
    if (play.charging) return;
    if (play.rally) rest();
    play.charging = true;
    play.chargeFrom = performance.now();
    play.power = 0;
    showAim(true);
    ctx.animate(charge);
  };
  const stopCharge = () => {
    play.charging = false;
    showAim(false);
    ctx.animate(() => false);
  };

  // A screen point to the gym floor, through the gym's camera at rest.
  const yawAt = (clientX: number, clientY: number): number | null => {
    const pose = ctx.gymPose();
    if (!pose) return null;
    const r = ctx.stage.getBoundingClientRect();
    const sx = clientX - r.left;
    const sy = clientY - r.top;
    const dir = pose.fwd.clone().addScaledVector(pose.right, (sx - pose.cx) / pose.f).addScaledVector(pose.up, -(sy - pose.cy) / pose.f).normalize();
    const t = (FLOOR_Y - pose.pos.y) / dir.y;
    if (t <= 0) return null;
    const p = pose.pos.clone().addScaledVector(dir, t);
    const c = contactPoint(0.5);
    const x = p.x - GYM.cx;
    const z = GYM.nb - p.z;
    return clamp(Math.atan2(x - c.x, Math.max(1, z - c.z)), -MAX_YAW, MAX_YAW);
  };

  // The court: touch to aim, hold to power up, let go. A touch never moves the
  // focus (only Tab does), and a drag that becomes a page scroll lets go.
  const court = ctx.court;
  court.addEventListener("pointerdown", (e) => {
    if (!ctx.atGym()) return;
    if (e.pointerType === "mouse") {
      e.preventDefault();
      court.setPointerCapture(e.pointerId);
    }
    const y = yawAt(e.clientX, e.clientY);
    if (y !== null) play.yaw = y;
    startCharge();
  });
  court.addEventListener("mousedown", (e) => e.preventDefault());
  court.addEventListener("pointermove", (e) => {
    if (!play.charging) return;
    const y = yawAt(e.clientX, e.clientY);
    if (y !== null) play.yaw = y;
  });
  court.addEventListener("pointerup", () => {
    if (play.charging) serve();
  });
  court.addEventListener("pointercancel", stopCharge);
  // Enter serves at middle power; Space's own click is skipped (its keyup served).
  court.addEventListener("click", (e) => {
    if (e.detail !== 0 || performance.now() - play.lastServeAt < 300) return;
    serve(0.5, play.yaw);
  });
  court.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      play.yaw = clamp(play.yaw + (e.key === "ArrowRight" ? 1 : -1) * 0.03, -MAX_YAW, MAX_YAW);
      if (!play.charging) {
        if (play.rally) rest();
        showAim(true);
        ctx.animate(() => false);
      }
      return;
    }
    if (e.key === " ") {
      e.preventDefault();
      if (!e.repeat) startCharge();
    }
  });
  court.addEventListener("keyup", (e) => {
    if (e.key === " ") {
      e.preventDefault();
      if (play.charging) serve();
    }
  });

  // The ball: flick it up. The speed sets the power, the direction aims, and a
  // curve adds side spin.
  const handle = ctx.handle;
  let drag: { x0: number; y0: number; pts: { x: number; y: number; t: number }[] } | null = null;
  handle.addEventListener("pointerdown", (e) => {
    if (!ctx.atGym()) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    if (play.rally) rest();
    drag = { x0: e.clientX, y0: e.clientY, pts: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }] };
  });
  handle.addEventListener("pointermove", (e) => {
    if (drag) drag.pts.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
  });
  const release = (e: PointerEvent) => {
    const d = drag;
    drag = null;
    if (!d) return;
    // A flick: measured over the last 120 ms of the swipe.
    const end = d.pts[d.pts.length - 1];
    const recent = d.pts.filter((p) => end.t - p.t < 120);
    const a = recent[0] ?? d.pts[0];
    const dt = Math.max(16, end.t - a.t);
    const vx = (end.x - a.x) / dt;
    const vy = (end.y - a.y) / dt;
    const speed = Math.hypot(vx, vy) * 1000;
    if (vy >= -0.2 || end.y - d.y0 > -24) return;
    const r = ctx.stage.getBoundingClientRect();
    const power = clamp((speed / r.height - 0.6) / 3.6, 0, 1);
    const yaw = clamp(Math.atan2(end.x - d.x0, d.y0 - end.y), -MAX_YAW, MAX_YAW);
    // a curve: how far the middle of the swipe sits off its straight line
    const mid = d.pts[Math.floor(d.pts.length / 2)];
    const lx = end.x - d.x0;
    const ly = end.y - d.y0;
    const len = Math.hypot(lx, ly) || 1;
    const off = ((mid.x - d.x0) * ly - (mid.y - d.y0) * lx) / len;
    const side = Math.abs(off) / len > 0.12 && len > 50 ? clamp((off / len) * 36, -26, 26) : 0;
    play.power = power;
    play.yaw = yaw;
    serve(power, yaw, side);
    e.preventDefault();
  };
  handle.addEventListener("pointerup", release);
  handle.addEventListener("pointercancel", () => {
    drag = null;
  });

  rest();

  return {
    /** The ball handle sits at the bottom of the gym's free frame. */
    layout(safe: { x0: number; x1: number; y1: number }) {
      const size = handle.offsetWidth || 64;
      const x = Math.round((safe.x0 + safe.x1) / 2 - size / 2);
      const y = Math.round(safe.y1 - size - 6);
      handle.style.transform = `translate(${x}px, ${y}px)`;
    },
    /** Leaving the gym lets go of a held serve. */
    leave() {
      if (play.charging) stopCharge();
    },
    busy: () => play.charging || !!play.rally,
  };
}
