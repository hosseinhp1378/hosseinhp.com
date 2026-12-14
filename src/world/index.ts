// The world (DESIGN.md, sections 5 to 7): a low-poly model of one weekday,
// filmed by a camera that follows the native scroll. It's loaded after the
// page's content (components/world/WorldLoader.tsx) and only adds to the HTML:
// every word here is also in the document under it.
import { Box3, Mesh, PerspectiveCamera, Raycaster, Vector2, Vector3, type Material, type Object3D } from "three";
import { fitPose, makeRig, STOPS, type Pose, type Rect } from "./camera";
import { makeGym, type GymCopy } from "./gym";
import { makeCards } from "./cards";
import { makeDesk } from "./desk";
import { makeNudge } from "./home";
import { makeLights } from "./light";
import { buildModel } from "./model";
import { makePins } from "./pins";
import { autoTier, makeRenderer, TIERS, type TierName } from "./render";
import type { SceneWords } from "./scenes";
import { setAboveTabbable, setTabbable } from "./tab-order";
import { sideBySide, sideFrame } from "./frame";
import { barSpace } from "@/lib/bar";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type WorldCopy = { banner: string; outcomes: GymCopy; scenes: Record<string, SceneWords> };
export type World = { resume: () => void; stop: () => void };

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => {
  const el = root.querySelector<T>(sel);
  if (!el) throw new Error(`world: missing ${sel}`);
  return el;
};

/** Debug hooks for the Playwright checks (frames drawn, the camera's place). */
type Probe = {
  frames: number;
  u: number;
  settled: number;
  running: boolean;
  tier: TierName;
  calls: number;
  tris: number;
  triangles: number;
  liberoPx: number;
  ready: boolean;
  /** For each pin's dot: does a ray from the camera through it hit that pin's own object first? (DESIGN.md, section 7) */
  rays?: () => { id: string; hit: string; ok: boolean }[];
  /** For scripts/render-posters.mjs: a place rendered at w x h, with its pins' anchors in that image. */
  poster?: (place: number, w: number, h: number) => { image: string; anchors: Record<string, [number, number]>; background: string };
};

export async function startWorld(leaving?: AbortSignal): Promise<World | null> {
  const root = document.documentElement;
  const world = $("#world");
  const stage = $("#stage");
  const canvas = $<HTMLCanvasElement>("canvas.gl", stage);
  const bar = $("#bar");
  const places = [...document.querySelectorAll<HTMLElement>(".place")];
  const panels = places.map((p) => $(".panel", p));
  // One overlay group per place, by its place's index.
  const groups = [...stage.querySelectorAll<HTMLElement>(".ovg")];
  const groupAt: HTMLElement[] = [];
  for (const g of groups) groupAt[Number(g.dataset.stop)] = g;
  const lines = $<SVGSVGElement>("#lines", stage);
  const track = $(".track", world);
  const scoreboard = $("#scoreboard");
  const fade = $(".fade", stage);
  const mark = document.querySelector<SVGElement>(".bar .mark");
  const copy = JSON.parse($("#world-copy").textContent ?? "{}") as WorldCopy;
  const rmq = matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = rmq.matches;

  const probe: Probe = { frames: 0, u: 0, settled: -1, running: false, tier: autoTier(), calls: 0, tris: 0, triangles: 0, liberoPx: 0, ready: false };
  (window as unknown as { __world?: Probe }).__world = probe;
  // Leaving the page while the world gets ready (the client router) ends the
  // start-up at its next step, and frees what it made by then.
  let undo = () => {
    delete (window as unknown as { __world?: Probe }).__world;
  };
  const left = () => {
    if (!leaving?.aborted) return false;
    undo();
    return true;
  };
  // Every listener the world adds goes with it when it stops.
  const ac = new AbortController();
  const { signal } = ac;

  // The world gets ready in short steps, yielding between them, so a tap or a
  // scroll during start-up is never stuck behind one long task.
  const pause = () =>
    new Promise<void>((done) => {
      const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
      if (s?.yield) void s.yield().then(done);
      else setTimeout(done, 0);
    });

  const model = await buildModel(pause);
  await pause();
  if (left()) return null;
  const renderer = makeRenderer(canvas, probe.tier);
  if (!renderer) {
    // No WebGL: the words show on their own, over the stage's plain ground.
    root.classList.add("no-gl");
    probe.ready = true;
    return null;
  }
  undo = () => {
    ac.abort();
    renderer.dispose();
    delete (window as unknown as { __world?: Probe }).__world;
  };
  const lights = makeLights(model.scene, model.mat, renderer.gl);
  renderer.setup(model.scene, lights.sun);
  probe.triangles = Math.round(model.triangles);
  const rig = makeRig();
  const camera = new PerspectiveCamera(35, 1, 0.3, 600);
  const view = { W: 390, H: 844 };
  const frameH = [0, 0, 0, 0];
  const MIN_MODEL = [200, 200, 170, 200];
  const scrollMap = { tops: [] as number[], ends: [] as number[], worldTop: 0 };
  const loop = { running: false, live: false, last: 0, gen: 0, visible: true, settled: -1, jumpUntil: 0, anim: new Set<(dt: number) => boolean>() };

  const request = () => {
    // nothing draws until the shaders are compiled (see the end of startWorld)
    if (!loop.live || root.classList.contains("no-gl") || !rig.poses.length) return;
    // a loop that hasn't drawn for a while isn't running (a hidden tab drops frames)
    if (loop.running && performance.now() - loop.last > 500) loop.running = false;
    if (!loop.running && loop.visible) {
      loop.running = true;
      // the probe says so at once, before the first frame draws
      probe.running = true;
      loop.last = performance.now();
      const gen = ++loop.gen;
      requestAnimationFrame((t) => tick(t, gen));
    }
  };

  await pause();
  if (left()) return null;
  const gym = makeGym({
    signal,
    scene: model.scene,
    solid: model.mat.solid,
    libero: model.hero.kit,
    stage,
    court: $<HTMLButtonElement>("#court"),
    handle: $("#ball-handle"),
    outcome: $("#outcome"),
    result: $("#result"),
    scoreLine: $("#sb-out"),
    aces: $("#sb-aces"),
    digs: $("#sb-digs"),
    hardProblems: [...document.querySelectorAll<HTMLElement>("[data-hard]")],
    lessons: [...document.querySelectorAll<HTMLElement>("[data-lesson]")],
    copy: copy.outcomes,
    gymPose: () => rig.poses[3],
    atGym: () => loop.settled === 2,
    reduced: () => reduced,
    animate: (step) => {
      loop.anim.add(step);
      request();
    },
  });

  const pins = makePins(groupAt, lines, model.marks);
  const animate = (step: (dt: number) => boolean) => {
    loop.anim.add(step);
    request();
  };
  // Home: a card opens with the nudge towards its prop.
  const nudge = makeNudge();
  const homeCards = makeCards({
    group: groupAt[0],
    panel: panels[0],
    atPlace: () => loop.settled === 0,
    signal,
    onOpen: (pin) => {
      nudge.towards(pins.anchorOf(pin.dataset.prop ?? "").clone(), reduced);
      animate(nudge.step);
    },
    onClose: () => {
      nudge.towards(null, reduced);
      animate(nudge.step);
    },
  });
  // The desk: a card opens with its part coming apart.
  const desk = makeDesk({
    world: model.scene,
    devices: model.devices,
    shared: new Set<Material>(Object.values(model.mat)),
    box: $("#xlabels", stage),
    words: copy.scenes ?? {},
    pose: () => rig.poses[2],
    width: () => view.W,
    reduced: () => reduced,
    animate,
    request,
  });
  const deskCards = makeCards({
    group: groupAt[1],
    panel: panels[1],
    atPlace: () => loop.settled === 1,
    signal,
    onOpen: (pin, card) => desk.explode(pin.dataset.prop ?? "", card),
    onClose: () => {
      desk.collapse();
      // the pins come back at once, so the one that opened the card can take the focus
      pins.show();
    },
  });

  // The free part of the screen for a place: right of the words on wide
  // screens and phones held sideways, above them on phones (DESIGN.md, Framing).
  // the bar's space: none once it's too tall to stick
  const barH = () => barSpace(bar);
  // the desk keeps a row for the monitor's tabs, so they sit under the bar
  const tabRow = () => (groupAt[1]?.querySelector<HTMLElement>(".pin.tab")?.offsetHeight ?? 0) + 4;
  const frameTop = (i: number) => barH() + (i === 2 ? scoreboard.offsetHeight + 18 : i === 1 ? 14 + tabRow() : 14);
  const safeFrame = (stop: number): Rect => {
    const i = clamp(stop - 1, 0, 3);
    if (sideBySide(view.W, view.H)) {
      const f = sideFrame(view.W, view.H, barH());
      // held sideways, the desk keeps its row for the tabs, and the gym's board sits over the court
      if (view.W < 1000) f.y0 += i === 1 ? tabRow() : i === 2 ? scoreboard.offsetHeight + 8 : 0;
      return f;
    }
    return { x0: 14, y0: frameTop(i), x1: view.W - 14, y1: (frameH[i] || view.H * 0.6) - 12 };
  };
  // On phones each place's words sit at the bottom of its screen, and the model gets the rest.
  const measureFrames = () => {
    const wide = sideBySide(view.W, view.H);
    places.forEach((p, i) => {
      if (wide) {
        frameH[i] = view.H;
        p.style.removeProperty("--frame-h");
        return;
      }
      // the words are measured with no card or result open, so opening one never moves the model
      const shown = [...panels[i].querySelectorAll<HTMLElement>(".card:not([hidden]), #result:not([hidden])")];
      const words = panels[i].querySelector<HTMLElement>(".words");
      const wordsHidden = !!words?.hidden;
      const told = panels[i].classList.contains("told");
      for (const el of shown) el.hidden = true;
      if (words) words.hidden = false;
      panels[i].classList.remove("told");
      const ph = panels[i].offsetHeight;
      for (const el of shown) el.hidden = false;
      if (words) words.hidden = wordsHidden;
      panels[i].classList.toggle("told", told);
      frameH[i] = Math.round(Math.max(frameTop(i) + MIN_MODEL[i] + 12, view.H - ph - 12));
      p.style.setProperty("--frame-h", `${frameH[i]}px`);
    });
  };
  const absTop = (el: Element) => el.getBoundingClientRect().top + scrollY;
  const measureScroll = () => {
    scrollMap.worldTop = absTop(world);
    scrollMap.tops = places.map(absTop);
    scrollMap.ends = places.map((p, i) => scrollMap.tops[i] + Math.max(0, p.offsetHeight - view.H));
  };
  // The camera's place along the day for a scroll position: 0 the whole model, 1 home … 4 door.
  const uForScroll = (y: number) => {
    const { tops, ends } = scrollMap;
    if (!tops.length) return 0;
    // less than a pixel from a snap point counts as on it
    const e = 0.99;
    if (y < tops[0] - e) return tops[0] > 0 ? clamp(y / tops[0], 0, 1) : 1;
    for (let i = 0; i < tops.length; i++) {
      if (y <= ends[i] + e) return i + 1;
      if (i < tops.length - 1 && y < tops[i + 1] - e) return i + 1 + (y - ends[i]) / (tops[i + 1] - ends[i]);
    }
    return 4;
  };
  const computePoses = () => {
    // the whole model is framed in the part of the stage that shows under the intro
    const shown = Math.max(view.H * 0.36, view.H - scrollMap.worldTop - 14);
    const poses: Pose[] = STOPS.map((st, i) => fitPose(st, i === 0 ? { x0: 16, y0: 14, x1: view.W - 16, y1: Math.min(view.H - 14, shown) } : safeFrame(i), view.W, view.H));
    rig.setPoses(poses);
  };

  let sized = "";
  const resize = (force = false) => {
    // a hidden stage has no size: keep the last one instead of a zero-size canvas
    if (!stage.clientWidth || !stage.clientHeight) return;
    const key = `${stage.clientWidth}x${stage.clientHeight}x${barH()}`;
    if (!force && key === sized) {
      measureScroll();
      rig.state.uTarget = uForScroll(scrollY);
      request();
      return;
    }
    sized = key;
    view.W = stage.clientWidth;
    view.H = stage.clientHeight;
    root.style.setProperty("--bar-h", `${barH()}px`);
    renderer.resize(view.W, view.H);
    measureFrames();
    measureScroll();
    computePoses();
    pins.clear();
    desk.refit();
    rig.state.uTarget = uForScroll(scrollY);
    layoutGym();
    request();
  };

  // A place's words fade in over the second half of the camera's move to it.
  const wordsFade = () => {
    const u = rig.state.u;
    const [from, span] = u > 3 && u < 4 ? [0.3, 0.38] : [0.45, 0.4];
    panels.forEach((el, i) => {
      const near = 1 - Math.min(1, Math.abs(u - (i + 1)));
      const o = reduced ? 1 : smooth(clamp((near - from) / span, 0, 1));
      const v = o >= 0.999 ? "" : o.toFixed(3);
      if (el.style.opacity !== v) el.style.opacity = v;
    });
  };
  // The camera rests on a place when both it and the scroll are there.
  const settleCheck = () => {
    const { u, uTarget } = rig.state;
    // the mark's orange dot sits on the nearest place (home above the first one)
    const dot = String(u < 0.5 ? 0 : clamp(Math.round(u) - 1, 0, 3));
    if (mark && mark.dataset.at !== dot) mark.dataset.at = dot;
    let at = -1;
    for (let i = 0; i < 4; i++) if (Math.abs(u - (i + 1)) < 0.004 && Math.abs(uTarget - (i + 1)) < 0.004) at = i;
    if (at !== loop.settled) {
      if (loop.settled === 2) gym.leave();
      // arriving at another place closes an open card
      if (at >= 0 && at !== 0 && homeCards.isOpen) homeCards.close(false);
      if (at >= 0 && at !== 1 && deskCards.isOpen) deskCards.close(false);
      // the desk's scenes load the first time the camera rests there
      if (at === 1) void desk.load();
      loop.settled = at;
      places.forEach((p, i) => p.toggleAttribute("data-on", i === at));
    }
    probe.settled = at;
  };

  // The gym's overlays: the court button over the floor you can aim at, the
  // ball handle below it, and the scoreboard on the wall (or above the court on phones).
  const project = (v: { x: number; y: number; z: number }, pose: Pose): [number, number] => {
    const d = { x: v.x - pose.pos.x, y: v.y - pose.pos.y, z: v.z - pose.pos.z };
    const z = d.x * pose.fwd.x + d.y * pose.fwd.y + d.z * pose.fwd.z;
    const dr = d.x * pose.right.x + d.y * pose.right.y + d.z * pose.right.z;
    const du = d.x * pose.up.x + d.y * pose.up.y + d.z * pose.up.z;
    return [pose.cx + (pose.f * dr) / z, pose.cy - (pose.f * du) / z];
  };
  const layoutGym = () => {
    const pose = rig.poses[3];
    if (!pose) return;
    const safe = pose.safe;
    const wide = view.W >= 1000;
    // a phone held sideways centres it over the court, right of the words
    const side = !wide && sideBySide(view.W, view.H);
    const mark = model.marks[wide ? "gym-wall" : "gym-banner"];
    if (mark) {
      const a = project(mark.getWorldPosition(new Vector3()), pose);
      let x = wide ? a[0] + 4 : side ? (safe.x0 + safe.x1 - scoreboard.offsetWidth) / 2 : (view.W - scoreboard.offsetWidth) / 2;
      let y = wide ? a[1] - scoreboard.offsetHeight / 2 : safe.y0 - scoreboard.offsetHeight - (side ? 6 : 10);
      x = clamp(x, side ? safe.x0 : 8, view.W - scoreboard.offsetWidth - 8);
      y = Math.max(y, barH() + 6);
      scoreboard.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    }
    const corners = [
      { x: -0.6 + 0.6, y: 0.1, z: -17.5 + 0.6 },
      { x: 17.4 - 0.6, y: 0.1, z: -17.5 + 0.6 },
      { x: -0.6 + 0.6, y: 0.1, z: 4.5 },
      { x: 17.4 - 0.6, y: 0.1, z: 4.5 },
    ].map((c) => project(c, pose));
    const x0 = clamp(Math.min(...corners.map((p) => p[0])), safe.x0, safe.x1);
    const x1 = clamp(Math.max(...corners.map((p) => p[0])), safe.x0, safe.x1);
    const y0 = clamp(Math.min(...corners.map((p) => p[1])), safe.y0, safe.y1);
    const y1 = clamp(Math.max(...corners.map((p) => p[1])), safe.y0, safe.y1);
    const court = $("#court");
    Object.assign(court.style, { width: `${Math.round(x1 - x0)}px`, height: `${Math.round(y1 - y0)}px`, transform: `translate(${Math.round(x0)}px, ${Math.round(y0)}px)` });
    gym.layout(safe);
  };
  // Every frame: only the resting place's group is on, and its pins follow the
  // model. After leaving, the last place's pins keep following while they fade.
  // Tab reaches only the resting place: its pins, then its words.
  const positionOverlays = () => {
    const at = loop.settled;
    const live = loop.visible && rig.poses.length > 0;
    const show = live && at >= 0;
    for (const g of groups) {
      const on = show && Number(g.dataset.stop) === at;
      g.classList.toggle("on", on);
      if (g.inert === on) g.inert = !on;
    }
    panels.forEach((el, i) => setTabbable(el, show && i === at));
    setAboveTabbable(!show);
    lines.classList.toggle("on", show && at !== 2);
    if (show && at !== 2 && (pins.layout.stop !== at || pins.layout.W !== view.W || pins.layout.H !== view.H)) pins.place(at, rig.poses[at + 1], view.W, view.H);
    // the gym has no pins: its court and scoreboard are laid out on their own
    if (!live || (show && at === 2)) pins.clear();
    // the desk's pins hide while a part is apart
    else if (pins.layout.stop >= 0) pins.follow(camera, view.W, view.H, pins.layout.stop === 1 && desk.apart);
    desk.follow(camera, view.W, view.H, live && at === 1);
  };

  const lightU = (u: number) => (u <= 1 ? lerp(-0.6, 0, u) : u - 1);
  const draw = () => {
    const u = rig.state.u;
    lights.at(lightU(u), TIERS[renderer.tier].lights, desk.apartness());
    const live = rig.poseAt(u);
    nudge.apply(live, u);
    rig.apply(camera, view.W, view.H);
    model.placeHero(u > 0.5 ? Math.round(clamp(u, 1, 4)) - 1 : 0);
    lights.aim(live.target, rig.lerpStops(u, "shadowR"));
    // a little more blur while flying over the model: it's smaller then
    renderer.frame(model.scene, camera, rig.lerpStops(u, "blur") + 0.35 * Math.sin(Math.PI * (u % 1)), live.cy, view.H);
    probe.frames++;
    probe.u = u;
    probe.calls = renderer.gl.info.render.calls;
    probe.tris = renderer.gl.info.render.triangles;
    settleCheck();
    wordsFade();
    positionOverlays();
    // how tall the libero stands on screen at the gym (DESIGN.md: at least 45 px at 390)
    if (loop.settled === 2) {
      const box = new Box3().setFromObject(model.hero.kit.root);
      const top = new Vector3((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2).project(camera);
      const foot = new Vector3((box.min.x + box.max.x) / 2, box.min.y, (box.min.z + box.max.z) / 2).project(camera);
      probe.liberoPx = Math.round(((top.y - foot.y) / 2) * view.H);
    }
  };

  // If frames run slower than about 36 a second during a move, step down a
  // tier; if the lowest still stutters, the posters take over.
  const stutter: number[] = [];
  const watchStutter = (dt: number) => {
    stutter.push(dt);
    if (stutter.length < 36) return;
    const avg = stutter.reduce((a, b) => a + b, 0) / stutter.length;
    stutter.length = 0;
    if (avg > 0.028 && renderer.tier === "low") toPosters();
    else if (avg > 0.028) {
      renderer.setTier(renderer.tier === "high" ? "mid" : "low");
      probe.tier = renderer.tier;
      renderer.setup(model.scene, lights.sun);
      renderer.resize(view.W, view.H);
    }
  };

  const fadeCut = () => {
    fade.classList.add("on");
    setTimeout(() => fade.classList.remove("on"), 160);
  };

  // The loop runs only while something moves, and stops when the world is scrolled away.
  const tick = (now: number, gen: number) => {
    if (gen !== loop.gen) return;
    if (!loop.visible) {
      rig.cut(rig.state.uTarget);
      loop.running = false;
      probe.running = false;
      settleCheck();
      wordsFade();
      positionOverlays();
      return;
    }
    // A frame's timestamp can be a little older than the moment the loop was
    // asked for, so the step is never negative; and never more than 50 ms.
    const dt = clamp((now - loop.last) / 1000, 0, 0.05);
    loop.last = now;
    let moving = false;
    const s = rig.state;
    if (reduced) {
      const to = s.uTarget < 0.5 ? 0 : Math.round(s.uTarget);
      moving = s.u !== to;
      rig.cut(to);
    } else {
      const d = s.uTarget - s.u;
      // a jump from a link, or across three places or more, cuts with a short dim
      if (Math.abs(d) > 1.2 && (performance.now() < loop.jumpUntil || Math.abs(d) > 2.2 || rig.crossesFlight())) {
        rig.cut(s.uTarget);
        fadeCut();
      } else moving = rig.step(dt);
    }
    if (moving || loop.anim.size) watchStutter(dt);
    for (const a of loop.anim) if (!a(dt)) loop.anim.delete(a);
    draw();
    probe.running = moving || loop.anim.size > 0;
    if (probe.running) requestAnimationFrame((t) => tick(t, gen));
    else loop.running = false;
  };

  addEventListener("scroll", () => {
    rig.state.uTarget = uForScroll(scrollY);
    request();
  }, { passive: true, signal });
  addEventListener("resize", () => resize(), { signal });
  document.fonts.addEventListener("loadingdone", () => resize(true), { signal });
  addEventListener("hashchange", () => {
    loop.jumpUntil = performance.now() + 600;
  }, { signal });
  // A world that shows less than a pixel (its edge just touching the screen's,
  // as when About is scrolled to the top) counts as scrolled away.
  const seen = new IntersectionObserver(
    (es) => {
      // several quick jumps can queue several entries: the last one is the current state
      loop.visible = es[es.length - 1].isIntersecting;
      if (loop.visible) request();
      else positionOverlays();
    },
    { rootMargin: "-1px 0px" },
  );
  seen.observe(world);
  // A still of one place, framed to fill a w x h image: the poster for when the
  // world can't run (src/world/posters.ts). Rendered, read and put back in one
  // task, so no frame of the live world comes between.
  const POSTER_ANCHORS = [
    ["shelf", "laptop", "gaming"],
    ["macbook", "phone-photo-shark", "phone-yard-manager", "zebra", "monitor-top"],
    [],
    ["letterbox", "under-letterbox", "envelope"],
  ];
  probe.poster = (place, w, h) => {
    const m = Math.round(0.04 * Math.min(w, h));
    const pose = fitPose(STOPS[place + 1], { x0: m, y0: m, x1: w - m, y1: h - m }, w, h);
    renderer.resize(w, h);
    lights.at(place, TIERS[renderer.tier].lights);
    rig.apply(camera, w, h, pose);
    model.placeHero(place);
    lights.aim(pose.target, STOPS[place + 1].shadowR);
    renderer.frame(model.scene, camera, STOPS[place + 1].blur, pose.cy, h);
    const image = canvas.toDataURL("image/jpeg", 0.82);
    const anchors: Record<string, [number, number]> = {};
    for (const id of POSTER_ANCHORS[place]) {
      const [x, y] = project(pins.anchorOf(id), pose);
      anchors[id] = [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
    }
    const background = `#${lights.background.getHexString()}`;
    resize(true);
    return { image, anchors, background };
  };
  probe.rays = () => {
    const rc = new Raycaster();
    const targets: Object3D[] = [];
    const shown = (o: Object3D) => {
      for (let n: Object3D | null = o; n; n = n.parent) if (!n.visible) return false;
      return true;
    };
    model.scene.traverse((o) => {
      if (!(o instanceof Mesh) || !shown(o)) return;
      const m = o.material as Material & { isShadowMaterial?: boolean };
      if (m.colorWrite !== false && !m.isShadowMaterial) targets.push(o);
    });
    return [...lines.querySelectorAll("circle")].map((c) => {
      const x = Number(c.getAttribute("cx"));
      const y = Number(c.getAttribute("cy"));
      rc.setFromCamera(new Vector2((x / view.W) * 2 - 1, 1 - (y / view.H) * 2), camera);
      const hit = rc.intersectObjects(targets, false)[0];
      let owner = "";
      for (let n: Object3D | null = hit?.object ?? null; n && !owner; n = n.parent) owner = (n.userData.prop as string | undefined) ?? "";
      const id = c.getAttribute("data-anchor") ?? "";
      return { id, hit: owner || (hit ? "the model around it" : "nothing"), ok: owner === id };
    });
  };
  // An open card changes its place's height: measure the scroll again, without moving the page.
  const grown = new ResizeObserver(() => {
    if (!rig.poses.length) return;
    measureScroll();
    rig.state.uTarget = uForScroll(scrollY);
    request();
  });
  grown.observe(track);
  rmq.addEventListener("change", (e) => {
    reduced = e.matches;
    request();
  }, { signal });

  // Stopping (the page leaves through the client router) ends the loop, drops
  // every listener and frees the GPU, so nothing keeps the old page alive.
  let halted = false;
  let posters: (() => void) | null = null;
  const halt = () => {
    if (halted) return;
    halted = true;
    loop.live = false;
    loop.gen++;
    ac.abort();
    seen.disconnect();
    grown.disconnect();
    renderer.dispose();
    places.forEach((p, i) => {
      p.removeAttribute("data-on");
      setTabbable(panels[i], true);
    });
    setAboveTabbable(true);
    delete root.dataset.world;
    delete (window as unknown as { __world?: Probe }).__world;
  };
  let stopped = false;
  const toPosters = () => {
    halt();
    void import("./posters").then((m) => {
      // not if the page left while they loaded
      if (!stopped) posters = m.startPosters();
    });
  };
  const stop = () => {
    stopped = true;
    halt();
    posters?.();
    posters = null;
  };
  undo = halt;

  // A phone can drop the GPU's context (low memory, a long time in the
  // background). three.js rebuilds when it comes back; if it hasn't within
  // 2 s, the stills take over.
  let lost = 0;
  canvas.addEventListener("webglcontextlost", () => {
    lost = window.setTimeout(toPosters, 2000);
  }, { signal });
  canvas.addEventListener("webglcontextrestored", () => {
    window.clearTimeout(lost);
    resize(true);
  }, { signal });

  await pause();
  if (left()) return null;
  try {
    await document.fonts.ready;
  } catch {
    // fonts are a nicety; the world works without them
  }
  // The banner is drawn into a canvas, so its font is loaded on its own: with
  // `font-display: optional` the page itself may not have used it yet.
  const family = getComputedStyle(root).getPropertyValue("--f-display-face").trim() || '"Tilt Warp"';
  try {
    await document.fonts.load(`118px ${family}`);
  } catch {
    // the banner falls back to the system face
  }
  if (left()) return null;
  model.makeBanner(copy.banner, family);
  resize(true);
  // With the world running, the places' links lead to the world's places. Any
  // other target lands again too, now that the bar and the places have their sizes.
  const hash = location.hash.slice(1);
  const target = hash ? document.getElementById(["home", "desk", "gym", "door"].includes(hash) ? `world-${hash}` : hash) : null;
  if (target) {
    target.scrollIntoView({ block: "start" });
    resize();
  }
  rig.cut(rig.state.uTarget);
  await pause();
  if (left()) return null;
  // Compile the shaders before the first frame (src/world/render.ts).
  lights.at(lightU(rig.state.u), TIERS[renderer.tier].lights);
  rig.poseAt(rig.state.u);
  rig.apply(camera, view.W, view.H);
  try {
    await renderer.compile(model.scene, camera);
  } catch {
    // compiling ahead is an optimisation; the first frame compiles anyway
  }
  await pause();
  if (left()) return null;
  loop.live = true;
  draw();
  probe.ready = true;
  root.dataset.world = "ready";
  return {
    resume: () => {
      // after a fall back to the stills, the halted world stays as it is
      if (!halted) resize(true);
    },
    stop,
  };
}
