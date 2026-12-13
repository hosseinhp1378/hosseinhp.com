// Parts Creator (DESIGN.md, section 9): the backend writes the form. The tab
// comes apart into two frames: the Odoo 16 host page lies back, and the
// Flutter Web app slides forward out of it and leans up to you. A definition
// sheet slides in from the backend's side, and its fields lift off one by one
// and snap into the form. Then the part type changes (the header's part shape
// swaps), and the fields re-form into a different set. Around it: a label
// strip prints next to a PDF page, a node is dragged across the parts tree,
// items stream in in small batches with a progress bar each, and a small 3D
// viewer talks to the app along a message line.
import { Euler, Group, type Object3D, Quaternion, Vector3 } from "three";
import { BOXC, bump, CYLC, ICOC, lerp, piece, PLINTH, rod, seg, setRod, smoother, textRows, V3 } from "./parts";
import type { SceneSpec } from "./types";

type Slot = readonly [number, number, number];

export const partsCreator: SceneSpec = {
  dur: 2.5,
  tilt: 60,
  extent: [-1.25, 1.25, 0, 0.7, -1.4, 1.4],
  keys: [[-1.25, 0, -1.4], [1.25, 0, -1.4], [-1.25, 0, 1.4], [1.25, 0, 1.4], [-0.84, 0.92, -0.3], [0.68, 0.92, -0.3]],
  build(sc, devices) {
    const g = sc.group;
    const root = new Group();
    g.add(root);
    root.add(piece((f) => f.box(0, -0.08, 0, 2.5, 0.08, 2.8, PLINTH)));
    const parts: [Object3D, number][] = [];
    const put = <T extends Object3D>(m: T, x: number, z: number, t0: number, y = 0) => {
      m.position.set(x, y, z);
      g.add(m);
      parts.push([m, t0]);
      return m;
    };
    // the Odoo 16 host page: a page lying back, its bar along the top
    const host = put(
      piece((f) => {
        f.box(0, 0, 0, 1.6, 0.02, 0.88, BOXC("#E7E9ED"));
        f.box(0, 0.02, -0.4, 1.6, 0.006, 0.08, "#8A8F98");
        textRows(f, -0.72, -0.25, 0.5, 6, 0.09, 0.021, "#C9CDD3", 5);
      }),
      0.15,
      -0.72,
      0.45,
    );
    // the Flutter Web app: a frame that slides forward out of the host and leans
    // up; it's the biggest thing here, because the form is the point
    const app = new Group();
    g.add(app);
    app.add(
      piece((f) => {
        f.cbox(0, 0.4, 0, 1.12, 0.8, 0.03, BOXC("#FBFAF6"));
        f.cbox(0, 0.77, 0.017, 1.12, 0.06, 0.004, "#3B4E86");
      }),
    );
    // the form: a header with the part's shape, and slots for the fields
    const head = new Group();
    head.position.set(-0.4, 0.66, 0.02);
    app.add(head);
    const door = piece((f) => {
      f.cbox(0, 0, 0, 0.13, 0.11, 0.008, "#3E5A7A");
      f.cbox(0.012, 0.022, 0.005, 0.08, 0.04, 0.004, "#A9CBC6");
    });
    const wheel = piece((f) => {
      f.ccyl(0, 0, 0, 0.06, 0.01, CYLC("#30333B"), 10, 0.06, Math.PI / 2);
      f.ccyl(0, 0, 0.006, 0.028, 0.01, CYLC("#C9CDD3"), 8, 0.028, Math.PI / 2);
    });
    head.add(door, wheel);
    app.add(piece((f) => f.cbox(0.1, 0.66, 0.018, 0.6, 0.05, 0.004, "#C9CDD3")));
    const SLOTS_A: Slot[] = [[-0.25, 0.5, 0.5], [0.2, 0.5, 0.3], [-0.25, 0.38, 0.5], [0.2, 0.38, 0.3], [-0.15, 0.26, 0.7]];
    const SLOTS_B: Slot[] = [[-0.3, 0.5, 0.4], [0.15, 0.5, 0.4], [-0.1, 0.38, 0.8], [-0.3, 0.26, 0.4], [0.15, 0.26, 0.4]];
    const slotMarks = piece((f) => {
      for (const [x, y, w] of SLOTS_A) f.cbox(x, y, 0.016, w, 0.07, 0.003, "#EEF0F3");
    });
    app.add(slotMarks);
    // the definition sheet, from the backend's side, with a field per row
    const sheet = piece((f) => {
      f.cbox(0, 0, 0, 0.5, 0.012, 0.7, BOXC("#FFF6DF"));
      f.cbox(0, 0.007, -0.32, 0.46, 0.004, 0.04, "#3E5A7A");
    });
    g.add(sheet);
    const fields = SLOTS_A.map(([, , w]) => {
      const m = piece((f) => f.cbox(0, 0, 0, 1, 0.06, 0.014, BOXC("#4F9A93")));
      m.scale.x = w;
      g.add(m);
      return m;
    });
    // PDF and labels: a small printer printing a label strip, and a PDF page beside it
    const printer = put(
      piece((f) => {
        f.box(0, 0, 0, 0.3, 0.14, 0.22, BOXC("#30333B"));
        f.box(0, 0.14, 0.06, 0.2, 0.006, 0.02, "#1C2436");
      }),
      -1.0,
      0.92,
      0.6,
    );
    const strip = piece((f) => {
      f.box(0, 0, 0.0, 0.16, 0.004, 1, "#FBFAF6");
      for (let i = 0; i < 4; i++) f.box(0, 0.004, 0.12 + i * 0.22, 0.12, 0.002, 0.1, "#1C2436");
    });
    strip.position.set(-1.0, 0.1, 1.03);
    g.add(strip);
    put(
      piece((f) => {
        f.box(0, 0, 0, 0.24, 0.008, 0.32, BOXC("#FBFAF6"));
        f.box(0.09, 0.008, -0.13, 0.06, 0.004, 0.06, "#C9CDD3");
        textRows(f, -0.1, -0.1, 0.16, 5, 0.05, 0.009, "#8A8F98", 2);
      }),
      -0.62,
      0.98,
      0.64,
    );
    // Parts tree: branches of nodes; one node is dragged to the other branch
    const TR = V3(-0.08, 0.04, 0.82);
    const BA = [V3(-0.28, 0.04, 1.08), V3(-0.32, 0.04, 1.28)];
    const BB = [V3(0.14, 0.04, 1.08), V3(0.2, 0.04, 1.28)];
    const node = (c: string) => {
      const m = piece((f) => f.cbox(0, 0, 0, 0.07, 0.07, 0.07, BOXC(c)));
      g.add(m);
      parts.push([m, 0.66]);
      return m;
    };
    const nRoot = node("#3E5A7A");
    const nA = node("#A9CBC6");
    const nB = node("#A9CBC6");
    const nA2 = node("#DCCBA8");
    const nB2 = node("#DCCBA8");
    const lines = [0, 1, 2, 3].map(() => {
      const m = rod(V3(0, 0, 0), V3(0, 1, 0), 0.008, "#1C2436", 4);
      g.add(m);
      return m;
    });
    // Streaming resolver: items arrive in small batches, each with its own progress bar
    const items = [0, 1, 2, 3, 4, 5].map((i) => {
      const card = piece((f) => f.cbox(0, 0, 0, 0.12, 0.02, 0.09, BOXC("#FBFAF6")));
      const bar = piece((f) => f.box(0.5, 0, 0, 1, 0.008, 0.02, "#4F9A93"));
      g.add(card, bar);
      return { card, bar, i };
    });
    // 3D viewer bridge: a small framed window with a model in it, and a message line to the app
    const viewer = put(
      piece((f) => {
        f.box(0, 0, 0, 0.42, 0.03, 0.34, BOXC("#30333B"));
        f.box(0, 0.03, 0, 0.36, 0.004, 0.28, "#2F5C7C");
      }),
      -0.98,
      -0.85,
      0.6,
    );
    const model3d = piece((f) => f.ico(0, 0, 0, 0.07, ICOC("#E8C98A"), 0));
    g.add(model3d);
    const msgLine = piece((f) => {
      for (let i = 0; i < 9; i++) f.cbox(i / 9 + 0.05, 0, 0, 0.06, 0.012, 0.012, "#1C2436");
    });
    g.add(msgLine);
    const msg = piece((f) => f.cbox(0, 0, 0, 0.05, 0.05, 0.05, BOXC("#E8C98A")));
    g.add(msg);
    // the Parts Creator tab itself drops off the monitor and opens into the two frames
    const tab = piece((f) => f.cbox(0, 0, 0, 0.34, 0.052, 0.01, "#3E8E87"));
    g.add(tab);
    const from = sc.toLocal(devices.monitor, V3(-0.42, 0.93, 0.04));
    const APP_AT = V3(-0.12, 0.12, 0.22);
    const APP_IN = V3(0.15, 0.03, -0.72);
    const flat = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0));
    const level = new Quaternion();
    const a = new Vector3();
    const b = new Vector3();
    const slotAt = (slots: readonly (readonly number[])[], i: number) => {
      const [x, y] = slots[i];
      app.updateMatrixWorld(true);
      return sc.group.worldToLocal(app.localToWorld(b.set(x, y, 0.03)));
    };
    sc.hide = [];
    sc.update = (t) => {
      const fly = smoother(seg(t, 0, 0.4));
      tab.visible = t < 0.5;
      tab.position.lerpVectors(from.p, APP_IN, fly);
      tab.position.y += Math.sin(Math.PI * fly) * 0.3;
      tab.quaternion.slerpQuaternions(from.q, level, fly);
      tab.scale.setScalar(lerp(from.s, 1, fly) * (1 - smoother(seg(t, 0.42, 0.5))));
      root.scale.setScalar(Math.max(0.001, smoother(seg(t, 0.36, 0.52))));
      for (const [m, t0] of parts) m.scale.setScalar(Math.max(0.001, smoother(seg(t, t0, t0 + 0.16))));
      // the app slides forward out of the host page and leans up
      const out = smoother(seg(t, 0.5, 0.85));
      app.position.lerpVectors(APP_IN, APP_AT, out);
      app.rotation.x = lerp(-Math.PI / 2, -0.55, out);
      app.scale.setScalar(Math.max(0.001, lerp(0.85, 1.3, out) * smoother(seg(t, 0.46, 0.56))));
      // the definition sheet slides in from the backend's side
      const sIn = smoother(seg(t, 0.85, 1.05));
      sheet.position.set(lerp(1.5, 0.93, sIn), 0.02, -0.02);
      sheet.visible = t >= 0.85;
      // fields lift off it one by one and snap into the form; then the part type
      // changes and they re-form into another set
      const swap = smoother(seg(t, 1.72, 1.86));
      const reform = smoother(seg(t, 1.86, 2.08));
      fields.forEach((m, i) => {
        const t0 = 1.08 + i * 0.09;
        const u = smoother(seg(t, t0, t0 + 0.2));
        const onSheet = a.set(0.93, 0.04, -0.22 + i * 0.12);
        m.visible = t >= 0.95;
        if (t < 1.86) {
          const A = slotAt(SLOTS_A, i);
          m.position.lerpVectors(onSheet, A, u);
          m.position.y += Math.sin(Math.PI * u) * 0.2;
          m.quaternion.slerpQuaternions(flat, app.quaternion, u);
          m.scale.set(lerp(0.4, SLOTS_A[i][2], u), 1, 1);
        } else {
          const A = slotAt(SLOTS_A, i).clone();
          const B = slotAt(SLOTS_B, i);
          m.position.lerpVectors(A, B, reform);
          m.quaternion.copy(app.quaternion);
          m.scale.set(lerp(SLOTS_A[i][2], SLOTS_B[i][2], reform), 1, 1);
        }
        m.material.color.setScalar(1 + 0.5 * bump(t, t0 + 0.2, 0.04));
      });
      door.visible = swap < 0.5;
      wheel.visible = swap >= 0.5;
      head.scale.set(Math.abs(Math.cos(Math.PI * swap)) || 0.01, 1, 1);
      slotMarks.visible = t < 1.86;
      // the label strip prints next to the PDF page
      strip.scale.set(1, 1, Math.max(0.001, 0.42 * smoother(seg(t, 1.95, 2.35))));
      // a node is dragged from one branch to the other
      const drag = smoother(seg(t, 2.05, 2.35));
      nRoot.position.copy(TR);
      nA.position.copy(BA[0]);
      nB.position.copy(BB[0]);
      nB2.position.copy(BB[1]);
      nA2.position.lerpVectors(BA[1], V3(0.02, 0.04, 1.32), drag);
      nA2.position.y += Math.sin(Math.PI * drag) * 0.15;
      setRod(lines[0], TR, BA[0]);
      setRod(lines[1], TR, BB[0]);
      setRod(lines[2], BB[0], BB[1]);
      setRod(lines[3], drag < 0.5 ? BA[0] : BB[0], nA2.position);
      for (const l of lines) l.visible = t >= 0.7;
      // streaming batches: three items, then three more, each with its own bar
      for (const { card, bar, i } of items) {
        const t0 = (i < 3 ? 1.0 : 1.45) + (i % 3) * 0.06;
        const u = smoother(seg(t, t0, t0 + 0.16));
        const x = 0.5 + (i % 3) * 0.17;
        const z = i < 3 ? 0.86 : 1.12;
        card.visible = bar.visible = t >= t0;
        card.position.set(lerp(1.35, x, u), 0.03, z);
        bar.position.set(x - 0.06, 0.042, z + 0.065);
        bar.scale.set(Math.max(0.001, 0.12 * smoother(seg(t, t0 + 0.12, t0 + 0.5 + (i % 3) * 0.08))), 1, 1);
      }
      // the viewer turns its model, and messages pass along the line to the app
      model3d.position.set(-0.98, 0.1, -0.85);
      model3d.rotation.y = t * 1.2;
      model3d.visible = t >= 0.66;
      const lineFrom = V3(-0.77, 0.05, -0.8);
      const lineTo = slotAt([[-0.56, 0.4]], 0).clone();
      msgLine.position.copy(lineFrom);
      a.copy(lineTo).sub(lineFrom);
      msgLine.scale.set(a.length() * smoother(seg(t, 0.7, 0.9)) || 0.001, 1, 1);
      msgLine.rotation.set(0, -Math.atan2(a.z, a.x), Math.atan2(a.y, Math.hypot(a.x, a.z)));
      const m1 = seg(t, 1.3, 1.6);
      const m2 = seg(t, 2.15, 2.45);
      const first = m1 > 0 && m1 < 1;
      msg.visible = first || (m2 > 0 && m2 < 1);
      msg.position.lerpVectors(first ? lineFrom : lineTo, first ? lineTo : lineFrom, first ? m1 : m2);
    };
    sc.labels = [
      { layer: "host", at: () => host.localToWorld(V3(0.45, 0.02, -0.44)), side: "above", show: 0.5 },
      { layer: "viewer", at: () => viewer.localToWorld(V3(0, 0.03, -0.17)), side: "above", show: 0.7 },
      { layer: "forms", at: () => app.localToWorld(V3(0.2, 0.8, 0.02)), side: "above", show: 1.1 },
      { layer: "app", at: () => app.localToWorld(V3(-0.4, 0, 0.02)), side: "below", show: 0.86 },
      { layer: "output", at: () => printer.localToWorld(V3(0.15, 0, 0.11)), side: "below", show: 1.95 },
      { layer: "tree", at: () => V3(-0.08, 0, 1.36).applyMatrix4(g.matrixWorld), side: "below", show: 2.05 },
      { layer: "stream", at: () => V3(0.67, 0, 1.2).applyMatrix4(g.matrixWorld), side: "below", show: 1.45 },
    ];
  },
};
