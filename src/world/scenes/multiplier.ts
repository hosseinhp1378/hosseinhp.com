// Multiplier Analysis (DESIGN.md, section 9): five services, one layer. The
// tab's window pulls out of the monitor and lies on the board with its data
// grid at the front. Behind it the integration layer is one bar, and five
// services of different shapes (they differ in sign-in and API version) plug
// into it from behind, unnamed. One stream of rows runs from the bar into the
// grid; then a write goes to Odoo.
import { Euler, Group, type Object3D, Quaternion, Vector3 } from "three";
import type { Frame } from "../kit";
import { BOXC, bump, CYLC, ICOC, lerp, outline, piece, PLINTH, seg, smoother, V3 } from "./parts";
import type { SceneSpec } from "./types";

export const multiplier: SceneSpec = {
  dur: 2.4,
  tilt: 60,
  extent: [-1.15, 1.15, 0, 0.4, -1.5, 1.3],
  build(sc, devices) {
    const g = sc.group;
    const root = new Group();
    g.add(root);
    root.add(piece((f) => f.box(0, -0.08, -0.1, 2.3, 0.08, 2.8, PLINTH)));
    // the window, built standing (x across, y up, z out of the screen); its origin is the bottom edge
    const W5 = 1.3;
    const CW = 0.235;
    const CX = (c: number) => (c - 2) * CW;
    const win = new Group();
    g.add(win);
    win.add(
      piece((f) => {
        f.cbox(0, 0.5, 0, W5, 0.95, 0.035, BOXC("#F6F4EE"));
        f.cbox(0, 0.945, 0.02, W5, 0.06, 0.008, "#D9DCE2");
        f.cbox(-0.4, 0.945, 0.026, 0.3, 0.05, 0.006, "#3B4E86");
      }),
    );
    const search = piece((f) => {
      f.cbox(0, 0.85, 0.022, W5 - 0.16, 0.07, 0.008, "#E7E9ED");
      f.cbox(-(W5 - 0.16) / 2 + 0.04, 0.85, 0.027, 0.012, 0.045, 0.004, "#1C2436");
    });
    win.add(search);
    const rowY = (r: number) => 0.74 - r * 0.094;
    const rows = [0, 1, 2, 3, 4, 5].map((r) => {
      const m = piece((f) => {
        for (let c = 0; c < 5; c++) f.cbox(CX(c), 0, 0, CW - 0.014, 0.08, 0.01, r === 0 ? "#C9CDD3" : r % 2 ? "#FFFFFF" : "#EEF0F3");
      });
      m.position.set(0, rowY(r), 0.028);
      win.add(m);
      return m;
    });
    const tints = ([[2, "#A9CBC6"], [3, "#E8C98A"]] as const).map(([c, hex]) => {
      const m = piece((f) => f.cbox(0, 0, 0, CW - 0.014, 0.55, 0.004, hex), { opacity: 0.6 });
      m.position.set(CX(c), rowY(2.5), 0.036);
      win.add(m);
      return m;
    });
    const parts: [Object3D, number][] = [];
    const put = <T extends Object3D>(m: T, x: number, z: number, t0: number, y = 0) => {
      m.position.set(x, y, z);
      g.add(m);
      parts.push([m, t0]);
      return m;
    };
    const writes = put(piece((f) => f.box(0, 0, 0, 0.26, 0.12, 0.26, BOXC("#8A8F98"))), 0.96, 1.0, 0.56);
    const packet = piece((f) => f.cbox(0, 0, 0, 0.08, 0.08, 0.08, BOXC("#1C2436")));
    g.add(packet);
    const bar = outline(
      piece((f) => {
        f.cbox(0, 0, 0, 1.8, 0.16, 0.16, BOXC("#FFF6DF"));
        for (let i = 0; i < 5; i++) f.cbox(-0.72 + i * 0.36, 0, -0.082, 0.09, 0.09, 0.006, "#1C2436");
      }),
    );
    bar.position.set(0, 0.12, -0.7);
    g.add(bar);
    const shapes: ((f: Frame, c: string) => void)[] = [
      (f, c) => f.cbox(0, 0, 0, 0.22, 0.22, 0.22, BOXC(c)),
      (f, c) => f.ccyl(0, 0, 0, 0.12, 0.22, CYLC(c), 10),
      (f, c) => f.ccyl(0, 0, 0, 0.13, 0.22, CYLC(c), 6),
      (f, c) => f.ccyl(0, 0, 0, 0.15, 0.22, CYLC(c), 3),
      (f, c) => f.ico(0, 0, 0, 0.13, ICOC(c), 0),
    ];
    const blocks = ["#3E5A7A", "#4F9A93", "#DCCBA8", "#22305A", "#8A8F98"].map((c, i) => {
      const m = piece((f) => {
        shapes[i](f, c);
        f.cbox(0, 0, 0.13, 0.06, 0.06, 0.08, BOXC("#1C2436"));
      });
      g.add(m);
      return m;
    });
    const slabs = rows.map(() => {
      const m = piece((f) => f.cbox(0, 0, 0, W5 - 0.12, 0.03, 0.08, BOXC("#E7E9ED")));
      g.add(m);
      return m;
    });
    const dev = devices.monitor;
    const from = sc.toLocal(dev, V3(0, 0.62, 0.03));
    // at rest it lies face up, its top edge towards the bar
    const rest = { p: V3(-0.06, 0.03, 0.88), q: new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0)) };
    const s0 = (1.24 / W5) * from.s;
    const start = from.p.clone().add(V3(0, -0.5 * s0, 0).applyQuaternion(from.q));
    // a point of the window at rest (it lies flat: its y runs to the back)
    const onGrid = (x: number, y: number) => V3(rest.p.x + x, rest.p.y + 0.04, rest.p.z - y);
    const a = new Vector3();
    sc.hide = [];
    sc.update = (t) => {
      // it comes out of the monitor (behind the plinth), so the plinth unfolds once it has landed
      const pull = smoother(seg(t, 0, 0.46));
      win.position.lerpVectors(start, rest.p, pull);
      win.position.y += Math.sin(Math.PI * pull) * 0.35;
      win.quaternion.slerpQuaternions(from.q, rest.q, pull);
      win.scale.setScalar(lerp(s0, 1, pull));
      root.scale.setScalar(Math.max(0.001, smoother(seg(t, 0.44, 0.6))));
      for (const [m, t0] of parts) m.scale.setScalar(Math.max(0.001, smoother(seg(t, t0, t0 + 0.16))));
      bar.scale.set(Math.max(0.001, smoother(seg(t, 0.58, 0.78))), 1, 1);
      blocks.forEach((b, i) => {
        const t0 = 0.78 + i * 0.08;
        const fly = smoother(seg(t, t0, t0 + 0.28));
        const plug = smoother(seg(t, t0 + 0.28, t0 + 0.38));
        b.visible = t >= t0;
        b.position.set(-0.72 + i * 0.36, 0.13, lerp(-1.42, -1.12, fly) + 0.13 * plug);
        b.scale.setScalar(Math.max(0.001, fly));
      });
      bar.material.color.setScalar(1 + [0, 1, 2, 3, 4].reduce((acc, i) => acc + 0.35 * bump(t, 1.16 + i * 0.08), 0));
      // one stream of rows, out of the bar and into the grid
      rows.forEach((r, i) => {
        const t0 = 1.52 + i * 0.06;
        const u = seg(t, t0, t0 + 0.28);
        const sl = slabs[i];
        sl.visible = t >= t0 && u < 1;
        sl.position.lerpVectors(a.set(0, 0.2, -0.6), onGrid(0, rowY(i)), smoother(u)).y += Math.sin(Math.PI * u) * 0.12;
        r.scale.set(1, t >= t0 + 0.28 ? 1 : 0.001, 1);
      });
      const glow = smoother(seg(t, 2.0, 2.15));
      for (const m of tints) {
        m.visible = glow > 0;
        m.material.opacity = 0.6 * glow;
      }
      search.material.color.setScalar(1 + 0.3 * bump(t, 2.05, 0.08));
      packet.visible = t >= 2.14 && t < 2.36;
      packet.position.lerpVectors(onGrid(CX(3), rowY(3)), V3(0.96, 0.18, 1.0), smoother(seg(t, 2.14, 2.34)));
      packet.position.y += Math.sin(Math.PI * seg(t, 2.14, 2.34)) * 0.2;
      writes.material.color.setScalar(1 + 0.5 * bump(t, 2.36, 0.05));
    };
    sc.labels = [
      { layer: "grids", at: () => rows[3].localToWorld(V3(CX(0) - CW / 2, 0, 0)), side: "left", show: 1.72 },
      { layer: "search", at: () => search.localToWorld(V3(0.5, 0.885, 0.03)), side: "above", show: 2.05 },
      { layer: "compat", at: () => rows[5].localToWorld(V3(CX(2), -0.045, 0)), side: "below", show: 2.05 },
      { layer: "availability", at: () => rows[5].localToWorld(V3(CX(3), -0.045, 0)), side: "below", show: 2.08 },
      { layer: "integration", at: () => bar.localToWorld(V3(-0.74, 0, 0.08)), side: "below", show: 0.78 },
      { layer: "writes", at: () => writes.localToWorld(V3(0, 0, 0.13)), side: "below", show: 2.34 },
    ];
  },
};
