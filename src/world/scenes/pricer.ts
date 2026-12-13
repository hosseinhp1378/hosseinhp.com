// Pricer (DESIGN.md, section 9): a part through its lifecycle, where old
// answers can't overwrite new ones. The Pricer tab drops off the monitor and
// becomes the first of seven Lifecycle tabs, stations along a conveyor laid
// flat; a product card rides from stage to stage, and the State block (the
// whole lifecycle in one place) lights up with it. Behind, the Infinite scroll
// list keeps moving and loading: the newer response arrives first and lands;
// the older one arrives late and is dropped. One row's rating changes at once;
// two Bulk pricing levers (percent, and a fixed amount) move. All of it sits in
// the module base: Inside Odoo.
import { CylinderGeometry, Euler, Group, type Object3D, Quaternion, Vector3 } from "three";
import { type Frame, M } from "../kit";
import { BOXC, bump, clamp, CYLC, keyed, lerp, outline, piece, PLINTH, seg, smoother, V3 } from "./parts";
import type { SceneSpec } from "./types";

export const pricer: SceneSpec = {
  dur: 2.5,
  tilt: 60,
  extent: [-1.25, 1.25, 0, 0.5, -1.4, 1.4],
  keys: [[-1.25, 0, -1.4], [1.25, 0, -1.4], [-1.25, 0, 1.4], [1.25, 0, 1.4], [0.55, 0.42, -0.75], [0.92, 0.42, -0.75]],
  build(sc, devices) {
    const g = sc.group;
    const root = new Group();
    g.add(root);
    // the module base: a tray with a raised rim
    const base = piece((f) => {
      f.box(0, -0.1, 0, 2.5, 0.1, 2.8, PLINTH);
      for (const [x, z, w, d] of [[0, -1.38, 2.5, 0.05], [0, 1.38, 2.5, 0.05], [-1.23, 0, 0.05, 2.8], [1.23, 0, 0.05, 2.8]]) f.box(x, 0, z, w, 0.06, d, BOXC("#30333B"));
    });
    root.add(base);
    const parts: [Object3D, number][] = [];
    const put = <T extends Object3D>(m: T, x: number, z: number, t0: number, y = 0) => {
      m.position.set(x, y, z);
      g.add(m);
      parts.push([m, t0]);
      return m;
    };
    // the conveyor, laid flat across the front
    const BZ = 0.62;
    const SX = (i: number) => -0.96 + i * 0.32;
    put(
      piece((f) => {
        f.box(0, 0, 0, 2.2, 0.03, 0.3, BOXC("#30333B"));
        for (const x of [-1.1, 1.1]) f.ccyl(x, 0.03, 0, 0.045, 0.34, CYLC("#8A8F98"), 10, 0.045, Math.PI / 2);
      }),
      0,
      BZ,
      0.5,
    );
    const cleats = new Group();
    g.add(cleats);
    const cleatAt: number[] = [];
    for (let i = 0; i < 14; i++) {
      const m = piece((f) => f.cbox(0, 0, 0, 0.02, 0.006, 0.28, "#5A5E68"));
      m.position.set(-1.05 + i * 0.16, 0.034, BZ);
      cleats.add(m);
      cleatAt.push(-1.05 + i * 0.16);
    }
    const TAB = ["#DCCBA8", "#D3A24A", "#C79A45", "#A9CBC6", "#4F9A93", "#3E5A7A", "#22305A"];
    const stations = TAB.map((c, i) =>
      put(
        piece((f) => {
          for (const z of [-0.18, 0.18]) f.box(0, 0, z, 0.03, 0.2, 0.03, BOXC("#30333B"));
          f.box(0, 0.2, 0, 0.04, 0.03, 0.4, BOXC("#30333B"));
          // the tab on top: wide and low, like a browser tab, in its stage's colour
          f.box(0, 0.23, 0, 0.2, 0.05, 0.3, BOXC(c));
        }),
        SX(i),
        BZ,
        0.55 + i * 0.04,
      ),
    );
    const card = piece((f) => {
      f.cbox(0, 0, 0, 0.17, 0.02, 0.13, BOXC("#F6F4EE"));
      f.cbox(0.04, 0.012, 0.02, 0.06, 0.004, 0.04, "#E8C98A");
    });
    g.add(card);
    // the State: one block that holds the whole lifecycle, a cell for each stage
    const state = put(piece((f) => f.box(0, 0, 0, 2.06, 0.1, 0.18, BOXC("#A9CBC6"))), 0, 0.2, 0.62);
    const cells = TAB.map((c, i) => {
      const m = piece((f) => f.cbox(0, 0, 0, 0.18, 0.012, 0.12, c));
      m.position.set(SX(i), 0.106, 0.2);
      g.add(m);
      parts.push([m, 0.66]);
      return m;
    });
    // the Infinite scroll list: rows move up and new ones load at the bottom
    const LX = -0.55;
    const LZ0 = -1.22;
    const LZ1 = -0.32;
    const list = put(outline(piece((f) => f.box(0, 0, 0, 0.92, 0.02, LZ1 - LZ0 + 0.06, BOXC("#FFF6DF")))), LX, (LZ0 + LZ1) / 2, 0.62);
    const ROWS = 9;
    const GAP = 0.105;
    const rows = Array.from({ length: ROWS }, () => {
      const m = piece((f) => {
        f.cbox(-0.06, 0, 0, 0.62, 0.006, 0.075, "#C9D4D0");
        f.cbox(0.32, 0.002, 0, 0.1, 0.006, 0.06, "#E8C98A");
      });
      g.add(m);
      return m;
    });
    const rating = piece((f) => {
      for (let k = 0; k < 3; k++) f.cbox(-0.04 + k * 0.04, 0, 0, 0.028, 0.008, 0.028, "#3E5A7A");
    });
    g.add(rating);
    // the two responses: the newer one crisp, the older one worn, its corner bent
    const newer = piece((f) => {
      f.cbox(0, 0, 0, 0.22, 0.03, 0.16, BOXC("#FBFAF6"));
      f.cbox(0, 0.017, 0, 0.18, 0.004, 0.12, "#4F9A93");
    });
    const older = piece((f) => {
      f.cbox(0, 0, 0, 0.22, 0.03, 0.16, BOXC("#B9B3A4"));
      f.cbox(0, 0.017, 0, 0.18, 0.004, 0.12, "#8F8A7E");
      f.geo(new CylinderGeometry(0.05, 0.05, 0.03, 3), BOXC("#9C9688")[2], M(0.09, 0.0, -0.06, 0.5));
    });
    older.rotation.y = 0.18;
    g.add(newer, older);
    // Bulk pricing: a lever with a part-of-a-whole knob (percent) and one with a coin stack (a fixed amount)
    const lever = (x: number, knob: (f: Frame) => void) => {
      put(piece((f) => f.box(0, 0, 0, 0.16, 0.05, 0.16, BOXC("#30333B"))), x, -0.75, 0.68);
      const arm = new Group();
      arm.position.set(x, 0.05, -0.75);
      g.add(arm);
      parts.push([arm, 0.7]);
      arm.add(
        piece((f) => {
          f.box(0, 0, 0, 0.025, 0.3, 0.025, BOXC("#8A8F98"));
          knob(f);
        }),
      );
      return arm;
    };
    const pct = lever(0.55, (f) => {
      f.ccyl(0, 0.32, 0, 0.06, 0.03, CYLC("#E8C98A"), 12, 0.06, Math.PI / 2);
      f.geo(new CylinderGeometry(0.061, 0.061, 0.032, 4, 1, false, 0, Math.PI / 2), "#C79A45", M(0, 0.32, 0, 0, Math.PI / 2));
    });
    const fix = lever(0.92, (f) => {
      for (let k = 0; k < 3; k++) f.cyl(0, 0.29 + k * 0.022, 0, 0.05, 0.018, CYLC("#C79A45"), 10);
    });
    // the Pricer tab itself drops off the monitor and becomes the first stage
    const tab = piece((f) => f.cbox(0, 0, 0, 0.34, 0.052, 0.01, "#D3A24A"));
    g.add(tab);
    const from = sc.toLocal(devices.monitor, V3(-0.05, 0.93, 0.04));
    const s0 = from.s;
    const turned = new Quaternion().setFromEuler(new Euler(0, Math.PI / 2, 0));
    const stops: [number, number][] = [];
    for (let i = 0; i < 7; i++) stops.push([0.85 + i * 0.2, SX(i)], [0.85 + i * 0.2 + 0.08, SX(i)]);
    const a = new Vector3();
    sc.hide = [];
    sc.update = (t) => {
      // the tab flies down to the first station, then the line unfolds from it
      const fly = smoother(seg(t, 0, 0.42));
      tab.visible = t < 0.58;
      tab.position.lerpVectors(from.p, V3(SX(0), 0.25, BZ - 0.12), fly);
      tab.position.y += Math.sin(Math.PI * fly) * 0.3;
      tab.quaternion.slerpQuaternions(from.q, turned, fly);
      tab.scale.setScalar(lerp(s0, 0.5, fly) * (1 - smoother(seg(t, 0.5, 0.58))));
      root.scale.setScalar(Math.max(0.001, smoother(seg(t, 0.38, 0.54))));
      for (const [m, t0] of parts) m.scale.setScalar(Math.max(0.001, smoother(seg(t, t0, t0 + 0.16))));
      // the belt runs while the card rides it, and the card stops at each stage
      const runs = seg(t, 0.85, 2.3);
      cleats.children.forEach((m, i) => {
        m.position.x = -1.05 + ((cleatAt[i] + 1.05 + runs * 2.2) % 2.24);
        m.visible = t > 0.6;
      });
      card.visible = t >= 0.82;
      card.position.set(keyed(stops, t), 0.05, BZ);
      card.scale.setScalar(Math.max(0.001, smoother(seg(t, 0.82, 0.9))));
      const stage = Math.round(clamp((card.position.x + 0.96) / 0.32, 0, 6));
      cells.forEach((m, i) => m.material.color.setScalar(t >= 0.85 && i === stage ? 1.6 : 1));
      // the list keeps scrolling; rows leaving the top disappear, new ones load at the bottom
      const scroll = seg(t, 0.75, 2.4) * 4.5 * GAP + 0.22 * smoother(seg(t, 1.25, 1.4));
      rows.forEach((m, i) => {
        const z = LZ1 - 0.04 - ((i * GAP + scroll) % (ROWS * GAP));
        m.position.set(LX, 0.024, z);
        m.visible = z > LZ0 + 0.02 && t >= 0.68;
        m.material.color.setScalar(1 + 0.4 * bump(t, 1.95, 0.05) + 0.4 * bump(t, 2.1, 0.05));
      });
      // one row's rating changes at once
      const rated = rows[3];
      rating.position.set(LX + 0.24, 0.03, rated.position.z);
      rating.visible = rated.visible;
      rating.material.color.setScalar(t >= 1.02 ? 2.2 : 0.45);
      rating.scale.setScalar(1 + 0.25 * bump(t, 1.02, 0.05));
      // two responses come back: the newer one first, and it lands; the older one late, and it's dropped
      const slot = V3(LX, 0.05, LZ1 + 0.06);
      const nIn = smoother(seg(t, 1.05, 1.27));
      newer.visible = t >= 1.05 && t < 1.42;
      newer.position.lerpVectors(V3(1.3, 0.3, -0.35), slot, nIn);
      newer.position.y += Math.sin(Math.PI * nIn) * 0.35;
      newer.scale.setScalar(1 - 0.9 * smoother(seg(t, 1.27, 1.42)));
      const oIn = smoother(seg(t, 1.45, 1.66));
      const drop = seg(t, 1.66, 2.0);
      older.visible = t >= 1.45 && drop < 1;
      if (t < 1.66) {
        older.position.lerpVectors(V3(1.3, 0.3, -0.25), slot, oIn);
        older.position.y += Math.sin(Math.PI * oIn) * 0.35;
      } else older.position.copy(a.copy(slot).add(V3(-0.7 * drop, 0.25 * Math.sin(Math.PI * Math.min(1, drop * 1.6)) - 0.6 * drop * drop, 0.08 * drop)));
      older.rotation.set(1.2 * drop, 0.18, 0.9 * drop);
      older.scale.setScalar(Math.max(0.001, 1 - smoother(seg(t, 1.85, 2.0))));
      list.material.color.setScalar(1 + 0.35 * bump(t, 1.3, 0.05));
      // the levers: percent, then a fixed amount
      pct.rotation.z = -0.5 * smoother(seg(t, 1.9, 2.0)) + 0.5 * smoother(seg(t, 2.25, 2.4));
      fix.rotation.z = -0.5 * smoother(seg(t, 2.05, 2.15)) + 0.5 * smoother(seg(t, 2.32, 2.45));
    };
    sc.labels = [
      { layer: "tabs", at: () => stations[3].localToWorld(V3(0, 0, 0.2)), side: "below", show: 0.75 },
      { layer: "scroll", at: () => list.localToWorld(V3(-0.2, 0.02, -(LZ1 - LZ0 + 0.06) / 2)), side: "above", show: 0.8 },
      { layer: "optimistic", at: () => list.localToWorld(V3(-0.22, 0.02, (LZ1 - LZ0 + 0.06) / 2)), side: "below", show: 1.02 },
      { layer: "bulk", at: () => V3(0.74, 0.4, -0.75).applyMatrix4(g.matrixWorld), side: "above", show: 1.9 },
      { layer: "state", at: () => state.localToWorld(V3(1.03, 0.05, 0)), side: "right", show: 0.85 },
      { layer: "odoo", at: () => base.localToWorld(V3(0, -0.05, 1.4)), side: "below", show: 0.5 },
    ];
  },
};
