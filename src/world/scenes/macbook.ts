// How I work (DESIGN.md, section 9): written-down rules keep the agent on the
// architecture. The MacBook lifts off the desk and opens out flat into a small
// rail yard. The Project template stamps out a new app's layered frame; the
// CLAUDE.md guides lay rails along it. A small cart, Claude Code, runs along
// the rails adding pieces to the app and never leaves them; its load passes
// the Code review gate (the barrier lifts after a check), and the track forks
// onto the Releases branch, where the load is merged.
import { Group, type Object3D, Quaternion, Vector3 } from "three";
import { BOXC, bump, CYLC, lerp, piece, seg, smoother, V3, walker } from "./parts";
import type { SceneSpec } from "./types";

type Pt = readonly [number, number];

export const macbook: SceneSpec = {
  dur: 2.55,
  tilt: 60,
  extent: [-1.0, 1.0, 0, 0.6, -1.6, 1.15],
  keys: [[-0.97, 0, -1.58], [0.97, 0, -1.58], [-0.97, 0, 1.06], [0.97, 0, 1.06], [-0.97, 0.3, -1.4], [0.97, 0.3, -1.4]],
  build(sc, devices) {
    const g = sc.group;
    // the MacBook, rebuilt at the scene's scale so its lid can open: base in front, lid hinged behind
    const S = 3.2;
    const mac = new Group();
    g.add(mac);
    // the base is as thick as the open lid lies high, so the yard is one level floor
    mac.add(
      piece((f) => {
        f.box(0, 0, 0, 0.6 * S, 0.04 * S, 0.42 * S, BOXC("#C3C7CD"));
        f.box(0, 0.04 * S, -0.02 * S, 0.5 * S, 0.004, 0.2 * S, "#8E939B");
        f.box(0, 0.04 * S, 0.14 * S, 0.2 * S, 0.003, 0.1 * S, "#B2B6BD");
      }),
    );
    const lid = new Group();
    lid.position.set(0, 0.03 * S, -0.21 * S);
    mac.add(lid);
    lid.add(
      piece((f) => {
        f.cbox(0, 0.2 * S, 0, 0.6 * S, 0.4 * S, 0.018 * S, BOXC("#C3C7CD"));
        f.cbox(0, 0.205 * S, 0.011 * S, 0.54 * S, 0.34 * S, 0.004, "#20232B");
      }),
    );
    const parts: [Object3D, number][] = [];
    const put = <T extends Object3D>(m: T, x: number, z: number, t0: number, y = 0) => {
      m.position.set(x, y, z);
      g.add(m);
      parts.push([m, t0]);
      return m;
    };
    // positions on the opened MacBook: the lid lies flat behind the base
    const Y = 0.041 * S + 0.004;
    // the app's layered frame, stamped on the lid
    const FZ = -0.93;
    const frameM = put(
      piece((f) => {
        const tiers = [[1.1, 0.5, "#A9CBC6"], [0.82, 0.36, "#DCCBA8"], [0.54, 0.22, "#E8C98A"]] as const;
        tiers.forEach(([w, d, c], i) => {
          const y = i * 0.05;
          for (const [x, z, ww, dd] of [[0, -d / 2, w, 0.035], [0, d / 2, w, 0.035], [-w / 2, 0, 0.035, d], [w / 2, 0, 0.035, d]]) f.box(x, y, z, ww, 0.05, dd, BOXC(c));
        });
      }),
      0,
      FZ,
      0.82,
      Y + 0.02,
    );
    const stamp = piece((f) => {
      f.box(0, 0, 0, 1.2, 0.12, 0.58, BOXC("#8C6744"));
      f.box(0, 0.12, 0, 0.12, 0.2, 0.12, BOXC("#5A5E68"));
      f.cyl(0, 0.32, 0, 0.09, 0.06, CYLC("#5A5E68"), 8);
    });
    g.add(stamp);
    // the track: up the left of the frame, round its back, down the right to the gate, then the fork
    const TP: Pt[] = [[-0.85, 0.95], [-0.85, 0.2], [-0.78, -0.62], [-0.6, -1.36], [0, -1.43], [0.6, -1.36], [0.78, -0.62], [0.82, 0.08]];
    // past the gate the track forks: straight on, or the Releases branch
    const MAIN: Pt[] = [[0.82, 0.5], [0.82, 1.0]];
    const BRANCH: Pt[] = [[0.82, 0.08], [0.82, 0.5], [0.6, 0.78], [0.25, 0.95], [-0.2, 0.98]];
    const railsFor = (pts: Pt[]) =>
      piece((f) => {
        for (let i = 0; i < pts.length - 1; i++) {
          const [ax, az] = pts[i];
          const [bx, bz] = pts[i + 1];
          const len = Math.hypot(bx - ax, bz - az);
          const a = Math.atan2(bx - ax, bz - az);
          const nx = Math.cos(a) * 0.045;
          const nz = -Math.sin(a) * 0.045;
          for (const s of [-1, 1]) f.box((ax + bx) / 2 + nx * s, 0.012, (az + bz) / 2 + nz * s, 0.016, 0.02, len + 0.016, BOXC("#9AA0A8"), a);
          for (let k = 0.05; k < len; k += 0.09) f.box(ax + (bx - ax) * (k / len), 0, az + (bz - az) * (k / len), 0.13, 0.012, 0.025, "#8C6744", a);
        }
      });
    const segs: Object3D[] = [];
    for (let i = 0; i < TP.length - 1; i++) {
      const m = railsFor([TP[i], TP[i + 1]]);
      m.position.y = Y;
      g.add(m);
      segs.push(m);
    }
    const branch = railsFor(BRANCH);
    branch.position.y = Y;
    g.add(branch);
    const main = railsFor(MAIN);
    main.position.y = Y;
    g.add(main);
    // the cart, Claude Code, with its load of pieces
    const cart = piece((f) => {
      f.box(0, 0.03, 0, 0.18, 0.05, 0.12, BOXC("#30333B"));
      for (const x of [-0.06, 0.06]) for (const z of [-0.065, 0.065]) f.ccyl(x, 0.03, z, 0.028, 0.02, CYLC("#1C2436"), 8, 0.028, Math.PI / 2);
    });
    g.add(cart);
    const load = [0, 1, 2, 3].map((i) => {
      const m = piece((f) => f.cbox(0, 0, 0, 0.055, 0.055, 0.055, BOXC(["#E8C98A", "#A9CBC6", "#E8C98A", "#DCCBA8"][i])));
      g.add(m);
      return m;
    });
    // where three of the pieces go in the frame
    const DROPS = [V3(-0.4, Y + 0.08, FZ - 0.12), V3(0, Y + 0.13, FZ - 0.1), V3(0.38, Y + 0.08, FZ + 0.1)];
    // the Code review gate: a post with a lamp, and a barrier across the track
    const post = put(piece((f) => f.box(0, 0, 0, 0.06, 0.26, 0.06, BOXC("#30333B"))), 0.96, 0.3, 0.7, Y);
    const lamp = piece((f) => f.ico(0, 0, 0, 0.04, "#FFFFFF", 0));
    lamp.position.set(0.96, Y + 0.3, 0.3);
    g.add(lamp);
    parts.push([lamp, 0.72]);
    const arm = new Group();
    arm.position.set(0.96, Y + 0.2, 0.3);
    g.add(arm);
    parts.push([arm, 0.72]);
    arm.add(
      piece((f) => {
        for (let i = 0; i < 4; i++) f.box(-0.06 - i * 0.07, 0, 0, 0.07, 0.03, 0.03, i % 2 ? "#FBFAF6" : "#C8402B");
      }),
    );
    // the Releases end: a buffer stop and the merged stack
    const stack = put(
      piece((f) => {
        f.box(0, 0, 0, 0.2, 0.05, 0.16, BOXC("#3E5A7A"));
        f.box(0, 0.05, 0, 0.2, 0.05, 0.16, BOXC("#4F9A93"));
      }),
      -0.42,
      0.98,
      0.72,
      Y,
    );
    const dev = devices.macbook;
    const from = sc.toLocal(dev, V3(0, 0, 0));
    const W1 = walker(TP);
    const W2 = walker(BRANCH);
    const L1 = W1.cum[W1.cum.length - 1];
    const L2 = W2.cum[W2.cum.length - 1];
    const w1 = new Vector3();
    const w2 = new Vector3();
    const level = new Quaternion();
    sc.hide = [dev];
    sc.update = (t) => {
      // the MacBook flies in at its own size and grows into the yard's ground; then the lid opens flat
      const lift = smoother(seg(t, 0, 0.42));
      mac.position.lerpVectors(from.p, V3(0, 0, 0.38), lift);
      mac.position.y += Math.sin(Math.PI * lift) * 0.3;
      mac.quaternion.slerpQuaternions(from.q, level, lift);
      mac.scale.setScalar(lerp(from.s / S, 1, lift));
      const open = smoother(seg(t, 0.42, 0.72));
      lid.rotation.x = lerp(-0.32, -Math.PI / 2, open);
      for (const [m, t0] of parts) m.scale.setScalar(Math.max(0.001, smoother(seg(t, t0, t0 + 0.16))));
      // the template stamps the frame: down, a press, and away
      const down = smoother(seg(t, 0.62, 0.8));
      const up = smoother(seg(t, 0.86, 1.0));
      stamp.visible = t >= 0.6;
      // after the press it moves off the frame and rests on the base, inside the loop
      stamp.position.set(lerp(-0.2, 0, down) + 0.3 * up, Y + lerp(0.8, 0.05, down) + 0.25 * Math.sin(Math.PI * up), FZ + 0.05 + 1.25 * up);
      stamp.scale.setScalar(Math.max(0.001, 1 - 0.5 * up));
      frameM.scale.y = Math.max(0.001, t < 0.8 ? 0.001 : smoother(seg(t, 0.8, 0.86)));
      // the guides lay the rails along the frame, piece by piece
      segs.forEach((m, i) => {
        const k = smoother(seg(t, 0.92 + i * 0.045, 1.0 + i * 0.045));
        m.scale.set(1, 1, 1);
        m.visible = k > 0.02;
        m.position.y = Y + 0.12 * (1 - k);
      });
      main.visible = t >= 1.3;
      branch.visible = t >= 1.34;
      // the cart runs the rails, dropping a piece into each tier, and stays on them
      const d1 = L1 * smoother(seg(t, 1.25, 1.92));
      const d2 = L2 * smoother(seg(t, 2.12, 2.45));
      const onBranch = t >= 2.12;
      cart.visible = t >= 1.2;
      const p = onBranch ? W2.at(d2, w1) : W1.at(d1, w1);
      const ahead = onBranch ? W2.at(Math.min(L2, d2 + 0.05), w2) : W1.at(Math.min(L1, d1 + 0.05), w2);
      cart.position.set(p.x, Y, p.z);
      if (ahead.distanceTo(p) > 1e-4) cart.rotation.y = Math.atan2(ahead.x - p.x, ahead.z - p.z) - Math.PI / 2;
      cart.scale.setScalar(Math.max(0.001, smoother(seg(t, 1.2, 1.28))));
      load.forEach((m, i) => {
        const onCart = cart.localToWorld(w2.set(-0.04 + (i % 2) * 0.07, 0.09 + (i > 1 ? 0.055 : 0), 0));
        const here = sc.group.worldToLocal(onCart.clone());
        const dropAt = [1.45, 1.6, 1.75][i];
        if (i < 3 && t >= dropAt) {
          const k = smoother(seg(t, dropAt, dropAt + 0.15));
          m.position.lerpVectors(here, DROPS[i], k);
          m.position.y += Math.sin(Math.PI * k) * 0.15;
        } else if (i === 3 && t >= 2.38) {
          const k = smoother(seg(t, 2.38, 2.52));
          m.position.lerpVectors(here, V3(-0.42, Y + 0.13, 0.98), k);
        } else m.position.copy(here);
        m.visible = cart.visible;
      });
      // the review: the lamp turns from amber to green, then the barrier lifts
      cart.updateMatrixWorld(true);
      lamp.material.color.set(t >= 1.98 ? "#3FAE6A" : "#E8A33A");
      arm.rotation.z = -1.35 * smoother(seg(t, 2.0, 2.12));
      stack.material.color.setScalar(1 + 0.5 * bump(t, 2.52, 0.05));
    };
    sc.labels = [
      { layer: "template", at: () => stamp.localToWorld(V3(0, 0.12, 0.29)), side: "below", show: 0.82 },
      { layer: "guide", at: () => V3(-0.85, Y, 0.3).applyMatrix4(g.matrixWorld), side: "right", show: 1.2 },
      { layer: "claude", at: () => cart.localToWorld(V3(0, 0.08, 0)), side: "above", show: 1.25 },
      { layer: "review", at: () => post.localToWorld(V3(0, 0, 0.04)), side: "below", show: 1.98 },
      { layer: "release", at: () => stack.localToWorld(V3(0, 0, 0.09)), side: "below", show: 2.3 },
    ];
  },
};
