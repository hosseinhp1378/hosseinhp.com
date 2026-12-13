// Yard Manager (DESIGN.md, section 9): a vehicle's path through the yard. A
// car rolls in along the yard's road, stops under the Scanner (one scan, then
// a multi-step flow), at the Survey forms (a form fills in, and a draft card
// stays with the car), then goes on through Services and sign-in to the
// Backend API. Behind the yard the app's layers stand: the Screens show the
// same step on a phone and a tablet and mirror between left-to-right and
// right-to-left; the Providers connect them to the Repositories, which never
// move: the screens change, the logic doesn't. Beside the Repositories a long
// sheet unrolls: the app's CLAUDE.md.
import { Euler, Group, type Object3D, Quaternion, Vector3 } from "three";
import { BOXC, bump, carPiece, CYLC, keyed, lerp, outline, piece, PLINTH, rod, seg, smoother, stepped, textRows, V3 } from "./parts";
import type { SceneSpec } from "./types";

export const yard: SceneSpec = {
  dur: 2.5,
  tilt: 60,
  extent: [-1.25, 1.25, 0, 0.75, -1.45, 1.4],
  keys: [[-1.25, 0, -1.45], [1.25, 0, -1.45], [-1.25, 0, 1.4], [1.25, 0, 1.4], [-0.85, 0.74, -1.22], [0.3, 0.69, -1.19], [1.04, 0.36, 0.8]],
  build(sc, devices) {
    const g = sc.group;
    const root = new Group();
    g.add(root);
    const RZ = 0.8;
    root.add(
      piece((f) => {
        f.box(0, -0.08, -0.02, 2.5, 0.08, 2.85, PLINTH);
        // the yard's gravel, the road across it, and its fence
        f.box(0, 0, 0.96, 2.5, 0.006, 0.86, "#C2B69C");
        f.box(-0.25, 0.006, RZ, 2.0, 0.01, 0.34, "#8A8F98");
        for (let i = 0; i < 9; i++) f.box(-1.15 + i * 0.22, 0.016, RZ, 0.1, 0.003, 0.02, "#EFECE6");
        for (let i = 0; i < 12; i++) f.box(-1.18 + i * 0.215, 0, 0.5, 0.025, 0.12, 0.025, BOXC("#8C6744"));
        f.box(0, 0.09, 0.5, 2.4, 0.018, 0.012, BOXC("#8C6744"));
      }),
    );
    // the Repositories: one block, part of the base. It never moves.
    const repo = outline(piece((f) => f.box(0, 0, 0, 1.1, 0.2, 0.42, BOXC("#FFF6DF"))));
    repo.position.set(-0.3, 0, -0.3);
    root.add(repo);
    const parts: [Object3D, number][] = [];
    const put = <T extends Object3D>(m: T, x: number, z: number, t0: number, y = 0) => {
      m.position.set(x, y, z);
      g.add(m);
      parts.push([m, t0]);
      return m;
    };
    // the stations along the road
    const scanner = put(
      piece((f) => {
        for (const z of [-0.21, 0.21]) f.box(0, 0, z, 0.05, 0.36, 0.05, BOXC("#3E5A7A"));
        f.box(0, 0.36, 0, 0.09, 0.07, 0.48, BOXC("#3E5A7A"));
        f.box(0.047, 0.37, 0, 0.004, 0.03, 0.22, "#F04A32");
      }),
      -0.55,
      RZ,
      0.5,
    );
    // a single scan, then a multi-step flow of three
    const SCANS = [[0.98, 0], [1.1, -0.09], [1.17, 0], [1.24, 0.09]] as const;
    const beams = SCANS.map(([, dx]) => {
      const m = piece((f) => f.cbox(0, 0, 0, 0.014, 0.22, 0.014, "#F04A32"));
      m.position.set(-0.55 + dx, 0.25, RZ);
      g.add(m);
      return m;
    });
    // the survey stand: a form card on an easel beside the road
    const stand = put(piece((f) => f.box(0, 0, 0, 0.05, 0.16, 0.05, BOXC("#8C6744"))), 0.05, 1.22, 0.52);
    const form = new Group();
    form.position.set(0.05, 0.16, 1.22);
    form.rotation.x = -0.95;
    g.add(form);
    parts.push([form, 0.54]);
    form.add(piece((f) => f.cbox(0, 0.16, 0, 0.34, 0.32, 0.02, BOXC("#F6F4EE"))));
    const fields = [0, 1, 2, 3].map((i) => {
      const m = piece((f) => f.cbox(0.11, 0, 0, 0.22, 0.035, 0.01, "#3E8E87"));
      m.position.set(-0.13, 0.26 - i * 0.065, 0.014);
      form.add(m);
      return m;
    });
    const draft = piece((f) => f.cbox(0, 0, 0, 0.12, 0.012, 0.09, BOXC("#E8C98A")));
    g.add(draft);
    // Services and sign-in: a gate with two token lamps that refresh in three steps
    const gate = put(
      piece((f) => {
        for (const z of [-0.21, 0.21]) f.box(0, 0, z, 0.05, 0.32, 0.05, BOXC("#C79A45"));
        f.box(0, 0.32, 0, 0.07, 0.05, 0.48, BOXC("#C79A45"));
      }),
      0.55,
      RZ,
      0.56,
    );
    const tokens = [-0.08, 0.08].map((z) => {
      const m = piece((f) => f.cyl(0, 0, 0, 0.035, 0.05, CYLC("#FFF6DF"), 8));
      m.position.set(0.55, 0.37, RZ + z);
      g.add(m);
      parts.push([m, 0.58]);
      return m;
    });
    // the Backend API, apart from the yard
    const backend = put(
      piece((f) => {
        f.box(0, 0, 0, 0.3, 0.36, 0.3, BOXC("#22305A"));
        for (let i = 0; i < 3; i++) f.box(0, 0.08 + i * 0.09, 0.152, 0.2, 0.025, 0.006, "#7C8FB8");
      }),
      1.04,
      RZ,
      0.6,
    );
    const car = carPiece("#4F9A93", "#DCE8E6");
    g.add(car);
    // the Screens: a phone and a tablet on stands, leaning back towards you
    const screens = new Group();
    screens.position.set(0, 0.3, -0.98);
    screens.rotation.x = -0.5;
    g.add(screens);
    parts.push([screens, 0.5]);
    const panel = (x: number, w: number, h: number) => {
      screens.add(
        piece((f) => {
          f.cbox(x, h / 2, 0, w, h, 0.035, BOXC("#2A2C33"));
          f.cbox(x, h / 2, 0.019, w - 0.04, h - 0.05, 0.004, "#F3F1EA");
        }),
      );
      const content = new Group();
      content.position.set(x, h / 2, 0.024);
      screens.add(content);
      // the start side has the header's icon and the rows' text; it mirrors as a whole
      content.add(
        piece((f) => {
          f.cbox(0, h / 2 - 0.06, 0, w - 0.06, 0.05, 0.004, "#3E8E87");
          f.cbox(-(w - 0.06) / 2 + 0.03, h / 2 - 0.06, 0.004, 0.035, 0.035, 0.004, "#F3F1EA");
          for (let i = 0; i < 4; i++) f.cbox(-(w - 0.06) / 2 + (w - 0.06) * 0.3, h / 2 - 0.13 - i * 0.07, 0, (w - 0.06) * 0.6, 0.032, 0.004, "#C9D4D0");
        }),
      );
      const mark = piece((f) => f.cbox(0, 0, 0, w - 0.06, 0.045, 0.003, "#E8C98A"));
      content.add(mark);
      return { content, mark, w, h };
    };
    const phone = panel(-0.72, 0.26, 0.5);
    const tablet = panel(-0.02, 0.64, 0.44);
    screens.add(
      piece((f) => {
        for (const x of [-0.72, -0.02]) f.cbox(x, -0.15, -0.03, 0.08, 0.3, 0.05, BOXC("#30333B"));
      }),
    );
    // the Providers: thin connectors from the Screens down to the Repositories
    const rodsAt = [-0.72, -0.25, 0.16];
    const provs = rodsAt.map((x) => {
      const m = rod(V3(x, 0.2, -0.5), V3(x, 0.3, -0.95), 0.016, "#4F9A93");
      g.add(m);
      return m;
    });
    const pulses = rodsAt.map(() => {
      const m = piece((f) => f.ico(0, 0, 0, 0.035, "#E8C98A", 0));
      g.add(m);
      return m;
    });
    // the CLAUDE.md sheet, unrolling beside the Repositories
    const sheet = piece((f) => {
      f.box(0.42, 0, 0, 0.84, 0.006, 0.4, BOXC("#F6F4EE"));
      textRows(f, 0.04, -0.17, 0.76, 9, 0.04, 0.007, "#8A8F98", 3);
    });
    sheet.position.set(0.3, 0, -0.3);
    g.add(sheet);
    const roll = piece((f) => f.ccyl(0, 0, 0, 0.05, 0.42, CYLC("#F6F4EE"), 10, 0.05, Math.PI / 2));
    g.add(roll);
    // the Yard Manager phone itself lifts off the desk and lands among the Screens
    const dev = devices["phone-yard-manager"];
    const copy = dev.clone();
    copy.traverse((o) => {
      o.castShadow = false;
    });
    g.add(copy);
    const from = sc.toLocal(dev);
    const rest = { p: V3(-0.72, 0.1, -0.9), q: new Quaternion().setFromEuler(new Euler(-0.5, 0, 0)), s: 1.6 };
    // the car's stops along the road, and the step each one is
    const KX = [[0.6, -1.15], [0.95, -0.55], [1.3, -0.55], [1.52, 0.05], [1.92, 0.05], [2.1, 0.55], [2.27, 0.55], [2.42, 0.74]] as const;
    const STEP = [[0, 0], [0.95, 0], [1.52, 1], [2.1, 2], [2.42, 3]] as const;
    const p = new Vector3();
    sc.hide = [dev];
    sc.update = (t) => {
      const lift = smoother(seg(t, 0, 0.42));
      copy.position.lerpVectors(from.p, rest.p, lift);
      copy.position.y += Math.sin(Math.PI * lift) * 0.3;
      copy.quaternion.slerpQuaternions(from.q, rest.q, lift);
      copy.scale.setScalar(lerp(from.s, rest.s, lift) * (1 - smoother(seg(t, 0.44, 0.56))));
      copy.visible = t < 0.56;
      root.scale.setScalar(Math.max(0.001, smoother(seg(t, 0.38, 0.54))));
      for (const [m, t0] of parts) m.scale.setScalar(Math.max(0.001, smoother(seg(t, t0, t0 + 0.16))));
      for (const m of provs) m.scale.x = m.scale.z = Math.max(0.001, smoother(seg(t, 0.6, 0.76)));
      // the car
      const x = keyed(KX, t);
      car.visible = t >= 0.6;
      car.position.set(x, 0.016, RZ);
      car.scale.setScalar(Math.max(0.001, smoother(seg(t, 0.6, 0.68))));
      beams.forEach((b, i) => {
        b.visible = bump(t, SCANS[i][0], 0.035) > 0.2;
      });
      // the form fills in; a draft card lifts off and rides with the car
      fields.forEach((m, i) => {
        m.scale.set(Math.max(0.001, smoother(seg(t, 1.56 + i * 0.06, 1.66 + i * 0.06))), 1, 1);
      });
      const df = smoother(seg(t, 1.8, 1.92));
      draft.visible = t >= 1.8;
      form.updateMatrixWorld(true);
      const fromForm = sc.group.worldToLocal(form.localToWorld(p.set(0, 0.2, 0.03)));
      const onCar = V3(car.position.x - 0.02, 0.16, RZ);
      draft.position.lerpVectors(fromForm, onCar, df);
      draft.position.y += Math.sin(Math.PI * df) * 0.15;
      // two tokens, refreshed in three steps
      tokens.forEach((m, i) =>
        m.material.color.setScalar(1 + [2.12, 2.17, 2.22].reduce((acc, at, k) => acc + 0.9 * bump(t, at + (k % 2 === i ? 0 : 0.025), 0.02), 0)),
      );
      backend.material.color.setScalar(1 + 0.6 * bump(t, 2.45, 0.05));
      // the screens follow the car's step, and mirror between left-to-right and right-to-left
      const step = stepped(STEP, t, 0);
      const flip = Math.cos(Math.PI * smoother(seg(t, 1.66, 1.86)));
      for (const s of [phone, tablet]) {
        s.content.scale.x = Math.abs(flip) < 0.02 ? 0.02 * Math.sign(flip || 1) : flip;
        s.mark.position.set(0, s.h / 2 - 0.13 - step * 0.07, 0.003);
        s.mark.visible = t >= 0.95;
      }
      // the providers carry each step down to the logic; the logic stays still
      pulses.forEach((m, i) => {
        const k = [0.95, 1.52, 2.1, 2.42].map((at) => seg(t, at + i * 0.03, at + i * 0.03 + 0.14)).find((v) => v > 0 && v < 1);
        m.visible = k !== undefined;
        if (k !== undefined) m.position.lerpVectors(V3(rodsAt[i], 0.3, -0.95), V3(rodsAt[i], 0.2, -0.5), k);
      });
      // the sheet unrolls to the right
      const un = smoother(seg(t, 0.8, 1.45));
      sheet.scale.set(Math.max(0.001, un), 1, 1);
      roll.position.set(0.3 + 0.84 * un, 0.05, -0.3);
      roll.rotation.z = -un * 8;
      roll.scale.setScalar(Math.max(0.001, smoother(seg(t, 0.62, 0.78))) * (1 - 0.4 * un));
    };
    sc.labels = [
      { layer: "screens", at: () => screens.localToWorld(V3(-0.02, 0.46, 0)), side: "above", show: 0.66 },
      { layer: "providers", at: () => provs[0].localToWorld(V3(0, 0, 0)), side: "left", show: 0.76 },
      { layer: "repositories", at: () => repo.localToWorld(V3(0, 0, 0.21)), side: "below", show: 0.6 },
      { word: "sheet", at: () => sheet.localToWorld(V3(0.62, 0, -0.2)), side: "above", show: 1.45 },
      { layer: "scanner", at: () => scanner.localToWorld(V3(0, 0, 0.24)), side: "below", show: 0.98 },
      { layer: "forms", at: () => stand.localToWorld(V3(0, 0, 0.1)), side: "below", show: 1.56 },
      { layer: "services", at: () => gate.localToWorld(V3(0, 0.38, -0.24)), side: "above", show: 2.12 },
      { layer: "backend", at: () => backend.localToWorld(V3(0, 0, 0.16)), side: "below", show: 2.42 },
    ];
  },
};
