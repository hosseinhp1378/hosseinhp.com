// Light by the time of day (DESIGN.md, section 5): one sun crosses the sky,
// and lamps come on at night. The time follows the camera along the day.
import { Color, DirectionalLight, HemisphereLight, PointLight, Vector3, type Scene, type WebGLRenderer } from "three";
import { col } from "./kit";
import { DEG, DOOR, GYM, type Materials } from "./model";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// Keyframes along the day. s: -0.6 the whole model, 0 home, 1 desk, 2 gym, 3 door.
// Hemisphere light is divided by pi in the shader, so it runs near 2 to 3 here.
const KEYS = [
  { s: -0.6, az: 112, el: 36, sun: "#FFDDB0", si: 2.5, sky: "#E2E4E6", gnd: "#E2C9A8", hi: 2.4, bg: "#ECDCCB", win: 0, lamp: 0, gym: 0, porch: 0 },
  { s: 0, az: 104, el: 18, sun: "#FFD29A", si: 3.0, sky: "#F0E0CB", gnd: "#D9B28A", hi: 2.7, bg: "#EED6C2", win: 0, lamp: 0, gym: 0, porch: 0 },
  { s: 1, az: 148, el: 58, sun: "#FFF6E8", si: 2.6, sky: "#DCEAF5", gnd: "#E6DCC9", hi: 2.6, bg: "#DCE6E9", win: 0, lamp: 0, gym: 0, porch: 0 },
  { s: 2, az: 254, el: 22, sun: "#FF9348", si: 4.6, sky: "#C4A3A8", gnd: "#9A6A4E", hi: 1.6, bg: "#E2A487", win: 0.35, lamp: 1, gym: 1, porch: 0 },
  { s: 2.55, az: 280, el: 2, sun: "#C9677A", si: 0.35, sky: "#4B4C86", gnd: "#3C3245", hi: 1.5, bg: "#5D4A6E", win: 0.75, lamp: 1, gym: 0.6, porch: 0.6 },
  { s: 3, az: 330, el: 30, sun: "#9FB4FF", si: 0.9, sky: "#2E3E6C", gnd: "#0F1420", hi: 0.95, bg: "#101829", win: 1, lamp: 1, gym: 0, porch: 1 },
];

export type Lights = {
  sun: DirectionalLight;
  /** Sets the hour: s as in KEYS. `lamps` is false on the low tier; `dim` (0 to 1) dims the sun and the sky by up to 45%, while a desk part is apart. */
  at: (s: number, lamps: boolean, dim?: number) => void;
  /** Aims the sun and fits its shadow to a radius around the target. */
  aim: (target: Vector3, radius: number) => void;
  background: Color;
};

export function makeLights(scene: Scene, mat: Materials, renderer: WebGLRenderer | null): Lights {
  const hemi = new HemisphereLight("#ffffff", "#888888", 1);
  const sun = new DirectionalLight("#ffffff", 3);
  sun.castShadow = true;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  scene.add(hemi, sun, sun.target);
  const porch = new PointLight("#FFC27A", 0, 4.2, 2);
  porch.position.set(DOOR.x + 0.98, 2.2, DOOR.z - 0.75);
  const hall = new PointLight("#FFC98A", 0, 6, 2);
  hall.position.set(DOOR.x, 2.1, DOOR.z + 1.2);
  const gymA = new PointLight("#E6EEFF", 0, 24, 1.4);
  gymA.position.set(GYM.cx, 6.4, -10);
  const gymB = new PointLight("#E6EEFF", 0, 24, 1.4);
  gymB.position.set(GYM.cx, 6.4, 1);
  scene.add(porch, hall, gymA, gymB);

  const c1 = new Color();
  const mix = (a: string, b: string, t: number, out: Color) => out.copy(col(a)).lerp(col(b), t);
  const background = new Color();
  const sunDir = new Vector3();

  const at = (s: number, lamps: boolean, dim = 0) => {
    let i = 0;
    while (i < KEYS.length - 2 && s > KEYS[i + 1].s) i++;
    const a = KEYS[i];
    const b = KEYS[i + 1];
    const t = clamp((s - a.s) / (b.s - a.s), 0, 1);
    const az = lerp(a.az, b.az, t) * DEG;
    const el = lerp(a.el, b.el, t) * DEG;
    sun.color.copy(mix(a.sun, b.sun, t, c1));
    const down = 1 - 0.45 * dim;
    sun.intensity = lerp(a.si, b.si, t) * down;
    hemi.color.copy(mix(a.sky, b.sky, t, c1));
    hemi.groundColor.copy(mix(a.gnd, b.gnd, t, c1));
    hemi.intensity = lerp(a.hi, b.hi, t) * down;
    mix(a.bg, b.bg, t, background);
    scene.background = background;
    const win = lerp(a.win, b.win, t);
    const lamp = lerp(a.lamp, b.lamp, t);
    const gym = lerp(a.gym, b.gym, t);
    const por = lerp(a.porch, b.porch, t);
    // window glass: the sky by day, warm rooms at night
    mat.win.color.copy(mix("#CFE3F1", "#FFC772", win, c1));
    mat.lamp.color.copy(mix("#8C8F96", "#FFF1D2", lamp, c1));
    mat.glow.color.setScalar(lerp(1, 0.92, win));
    porch.intensity = por * 0.85;
    hall.intensity = por * 2.6;
    gymA.intensity = lamps ? gym * 9 : 0;
    gymB.intensity = lamps ? gym * 9 : 0;
    if (renderer) renderer.toneMappingExposure = 1;
    sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  };

  const aim = (target: Vector3, radius: number) => {
    sun.position.copy(target).addScaledVector(sunDir, 70);
    sun.target.position.copy(target);
    sun.target.updateMatrixWorld();
    const c = sun.shadow.camera;
    c.left = -radius;
    c.right = radius;
    c.top = radius;
    c.bottom = -radius;
    c.near = 1;
    c.far = 160;
    c.updateProjectionMatrix();
  };

  return { sun, at, aim, background };
}
