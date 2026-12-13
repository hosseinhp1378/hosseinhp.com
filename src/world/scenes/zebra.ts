// Inventory Genius (DESIGN.md, section 9): a path, not a stack. The handheld
// lifts off the desk and the path unfolds from it; its scan becomes a token
// that walks the app's layers. The network layer is three gates (a
// connectivity check, a health probe, retries); the retries turn it back
// twice, the second wait longer, before it gets through. A signal mark
// flickers over the network layer.
import { Euler, Group, type Object3D, Quaternion, Vector3 } from "three";
import { BOXC, bump, CYLC, keyed, lerp, outline, piece, PLINTH, seg, signalBars, smoother, stepped, V3, walker } from "./parts";
import type { SceneSpec } from "./types";

export const zebra: SceneSpec = {
  dur: 2.45,
  tilt: 60,
  extent: [-1.2, 1.2, 0, 0.45, -1.4, 1.2],
  build(sc, devices) {
    const g = sc.group;
    const root = new Group();
    g.add(root);
    root.add(piece((f) => f.box(0, -0.08, -0.1, 2.4, 0.08, 2.6, PLINTH)));
    // three rows, read like a board game: left to right, back, then out to the front
    const P2: Record<string, [number, number]> = {
      S1: [0.05, -1.0], S2: [0.72, -1.0], A1: [1.0, -1.0], A2: [1.0, -0.1], S3: [0.62, -0.1], G1: [0.2, -0.1],
      G2: [-0.2, -0.1], G3: [-0.6, -0.1], B1: [-1.0, -0.1], B2: [-1.0, 0.8], S5: [-0.55, 0.8], S6: [0.55, 0.8],
    };
    const route = ["S1", "S2", "A1", "A2", "S3", "G1", "G2", "G3", "B1", "B2", "S5", "S6"];
    root.add(
      piece((f) => {
        for (let i = 0; i < route.length - 1; i++) {
          const [ax, az] = P2[route[i]];
          const [bx, bz] = P2[route[i + 1]];
          f.box((ax + bx) / 2, 0, (az + bz) / 2, 0.04, 0.012, Math.hypot(bx - ax, bz - az) + 0.04, "#1C2436", Math.atan2(bx - ax, bz - az));
        }
      }),
    );
    const parts: [Object3D, number][] = [];
    const put = <T extends Object3D>(m: T, x: number, z: number, t0: number, y = 0) => {
      m.position.set(x, y, z);
      g.add(m);
      parts.push([m, t0]);
      return m;
    };
    const station = (key: string, c: string, t0: number) => put(piece((f) => f.cyl(0, 0, 0, 0.15, 0.08, CYLC(c), 6)), P2[key][0], P2[key][1], t0);
    const s1 = station("S1", "#4F9A93", 0.48);
    const s2 = station("S2", "#DCCBA8", 0.52);
    const s3 = station("S3", "#A9CBC6", 0.56);
    const plate = put(outline(piece((f) => f.box(0, 0, 0, 1.15, 0.02, 0.44, BOXC("#FFF6DF")))), -0.2, -0.1, 0.6);
    const gates = ["G1", "G2", "G3"].map((key) =>
      put(
        piece((f) => {
          for (const z of [-0.13, 0.13]) f.box(0, 0, z, 0.05, 0.34, 0.05, BOXC("#3E5A7A"));
          f.box(0, 0.34, 0, 0.05, 0.05, 0.31, BOXC("#3E5A7A"));
        }),
        P2[key][0],
        P2[key][1],
        0.62,
        0.02,
      ),
    );
    const s5 = station("S5", "#C79A45", 0.66);
    const backend = put(
      piece((f) => {
        f.box(0, 0, 0, 0.34, 0.4, 0.3, BOXC("#22305A"));
        for (let i = 0; i < 3; i++) f.box(0, 0.09 + i * 0.1, 0.152, 0.22, 0.028, 0.006, "#7C8FB8");
      }),
      P2.S6[0],
      P2.S6[1],
      0.7,
    );
    const bars = signalBars(g, -0.2, 0.46, -0.1);
    const token = piece((f) => f.cbox(0, 0, 0, 0.13, 0.13, 0.13, BOXC("#C8402B")));
    g.add(token);
    const laser = piece((f) => f.cbox(0.5, 0, 0, 1, 0.025, 0.025, "#F04A32"));
    g.add(laser);
    // the handheld itself lifts off the desk, its scan window towards the path
    const dev = devices.zebra;
    const copy = dev.clone();
    copy.traverse((o) => {
      o.castShadow = false;
    });
    g.add(copy);
    const from = sc.toLocal(dev);
    const rest = { p: V3(-0.72, 0.02, -1.0), q: new Quaternion().setFromEuler(new Euler(0, -Math.PI / 2, 0)), s: 1.4 };
    const win = rest.p.x + 0.222 * rest.s;
    laser.position.set(win, 0.02 + 0.054 * rest.s, rest.p.z);
    const W2 = walker(route.map((k) => P2[k]));
    const dOf = (k: string) => W2.cum[route.indexOf(k)];
    const g3 = dOf("G3");
    // the retries gate turns it back twice, and it waits longer the second time
    const KF = [
      [0.74, dOf("S1")], [0.92, dOf("S2")], [1.12, dOf("S3")], [1.27, dOf("G1")], [1.36, dOf("G2")], [1.43, g3 - 0.08], [1.5, g3 - 0.24],
      [1.58, g3 - 0.24], [1.66, g3 - 0.08], [1.73, g3 - 0.26], [1.89, g3 - 0.26], [2.0, g3 + 0.12], [2.15, dOf("S5")], [2.4, dOf("S6") - 0.22],
    ] as const;
    const passes = [[1.27, 0], [1.36, 1], [1.96, 2]] as const;
    const refusals = [1.43, 1.66];
    const BARS = [[1.1, 3], [1.18, 1], [1.26, 3], [1.4, 2], [1.48, 1], [1.56, 2], [1.7, 1], [1.8, 3], [1.88, 2], [1.95, 3]] as const;
    const at = new Vector3();
    sc.hide = [dev];
    sc.update = (t) => {
      // it flies from the desk (behind the plinth), so the plinth unfolds once it has landed
      const lift = smoother(seg(t, 0, 0.42));
      copy.position.lerpVectors(from.p, rest.p, lift);
      copy.position.y += Math.sin(Math.PI * lift) * 0.3;
      copy.quaternion.slerpQuaternions(from.q, rest.q, lift);
      copy.scale.setScalar(lerp(from.s, rest.s, lift));
      root.scale.setScalar(Math.max(0.001, smoother(seg(t, 0.4, 0.56))));
      // the path unfolds from the handheld, one part after another
      for (const [m, t0] of parts) m.scale.setScalar(Math.max(0.001, smoother(seg(t, t0, t0 + 0.16))));
      // the laser fires from the scan window, and the scan becomes the token
      laser.visible = t >= 0.58 && t < 0.82;
      laser.scale.x = Math.max(0.001, seg(t, 0.58, 0.68) * (P2.S1[0] - 0.15 - win));
      token.visible = t >= 0.68;
      W2.at(keyed(KF, t), at);
      token.position.set(at.x, 0.15, at.z);
      token.scale.setScalar(t < 0.74 ? Math.max(0.001, smoother(seg(t, 0.68, 0.74))) : 1);
      gates.forEach((m, i) => {
        const pass = passes.filter((p) => p[1] === i).reduce((a, p) => a + bump(t, p[0]), 0);
        const no = i === 2 ? refusals.reduce((a, r) => a + bump(t, r), 0) : 0;
        m.material.color.setRGB(1 + 0.8 * pass + 0.7 * no, 1 + 0.8 * pass - 0.35 * no, 1 + 0.8 * pass - 0.35 * no);
      });
      const lit = stepped(BARS, t, 3);
      bars.forEach((b, i) => {
        b.visible = t >= 0.66;
        b.material.color.setScalar(i < lit ? 1 : 0.28);
      });
    };
    sc.labels = [
      { layer: "scan", at: () => s1.localToWorld(V3(0, 0.08, -0.15)), side: "above", show: 0.74 },
      { layer: "flows", at: () => s2.localToWorld(V3(0, 0.08, -0.15)), side: "above", show: 0.92 },
      { layer: "state", at: () => s3.localToWorld(V3(0, 0.08, -0.15)), side: "above", show: 1.12 },
      { layer: "network", at: () => plate.localToWorld(V3(0, 0, 0.22)), side: "below", show: 1.27 },
      { layer: "auth", at: () => s5.localToWorld(V3(0, 0, 0.15)), side: "below", show: 2.15 },
      { layer: "backend", at: () => backend.localToWorld(V3(0, 0, 0.15)), side: "below", show: 2.38 },
    ];
  },
};
