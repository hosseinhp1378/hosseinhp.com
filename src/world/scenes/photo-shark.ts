// Photo Shark (DESIGN.md, section 9): the queue outlives the app. The phone
// lifts off the desk and lies on the board; its screen comes forward, and
// photos drop from it through the local database into the sync queue. The
// app's own layers go dark, as if it were killed, while the queue stays lit.
// The app comes back; only then, with a network, does the isolate empty the
// queue into the upload pipeline, which packs the photos and sends them across
// to the Odoo server.
import { Euler, Group, type Object3D, Quaternion, Vector3 } from "three";
import { BOXC, bump, CYLC, lerp, outline, piece, PLINTH, seg, signalBars, smoother, V3 } from "./parts";
import type { SceneSpec } from "./types";

export const photoShark: SceneSpec = {
  dur: 2.5,
  tilt: 60,
  extent: [-1.15, 1.15, 0, 0.5, -1.45, 1.35],
  build(sc, devices) {
    const g = sc.group;
    const root = new Group();
    g.add(root);
    root.add(piece((f) => f.box(0, -0.08, -0.05, 2.3, 0.08, 2.8, PLINTH)));
    const parts: [Object3D, number][] = [];
    const put = <T extends Object3D>(m: T, x: number, z: number, t0: number, y = 0) => {
      m.position.set(x, y, z);
      g.add(m);
      parts.push([m, t0]);
      return m;
    };
    // the phone, built standing (x across, y up its length, z out of the screen)
    const phone = new Group();
    g.add(phone);
    phone.add(piece((f) => f.cbox(0, 0, 0, 0.38, 0.74, 0.05, BOXC("#2A2C33"))));
    const screen = piece((f) => {
      f.cbox(0, 0, 0, 0.34, 0.68, 0.014, "#F3E8D2");
      f.cbox(0, 0.11, 0.008, 0.28, 0.24, 0.004, "#1B1E24");
      f.cbox(0, 0.11, 0.01, 0.25, 0.19, 0.004, "#2F5C7C");
      for (let i = 0; i < 3; i++) f.cbox(-0.09 + i * 0.09, -0.17, 0.008, 0.075, 0.075, 0.004, "#DCCBA8");
      f.cbox(0, -0.27, 0.008, 0.07, 0.07, 0.004, "#1B1E24");
    });
    phone.add(screen);
    const state = put(piece((f) => f.box(0, 0, 0, 0.38, 0.22, 0.32, BOXC("#A9CBC6"))), 0.4, -1.02, 0.42);
    const db = put(
      piece((f) => {
        for (let i = 0; i < 3; i++) f.cyl(0, i * 0.075, 0, 0.2, 0.06, CYLC("#DCCBA8"), 12);
      }),
      -0.62,
      0.12,
      0.45,
    );
    const queue = put(
      outline(
        piece((f) => {
          f.box(0, 0, 0, 0.76, 0.05, 0.3, BOXC("#FFF6DF"));
          for (let i = 0; i < 5; i++) f.box(-0.32 + i * 0.16, 0.05, 0, 0.02, 0.07, 0.3, BOXC("#C9B68E"));
        }),
      ),
      0.2,
      0.05,
      0.48,
    );
    const iso = put(piece((f) => f.cyl(0, 0, 0, 0.16, 0.26, CYLC("#4F9A93"), 6)), 0.93, 0.05, 0.52);
    const crate = put(piece((f) => f.box(0, 0, 0, 0.36, 0.2, 0.32, BOXC("#C79A45"))), 0.88, 0.98, 0.56);
    const lid = piece((f) => f.box(0, 0, 0.16, 0.38, 0.03, 0.32, BOXC("#B48A3E")));
    g.add(lid);
    const server = put(
      piece((f) => {
        f.box(0, 0, 0, 0.34, 0.52, 0.3, BOXC("#22305A"));
        for (let i = 0; i < 4; i++) f.box(0, 0.09 + i * 0.1, 0.152, 0.22, 0.03, 0.006, "#7C8FB8");
      }),
      -0.55,
      1.0,
      0.6,
    );
    const bars = signalBars(g, 0.18, 0, 1.0);
    const cards = [0, 1, 2, 3].map(() => {
      const m = piece((f) => {
        f.cbox(0, 0, 0, 0.13, 0.015, 0.16, "#F3E8D2");
        f.cbox(0, 0.009, -0.015, 0.1, 0.004, 0.08, "#2F5C7C");
      });
      g.add(m);
      return m;
    });
    const parcel = piece((f) => f.cbox(0, 0, 0, 0.16, 0.13, 0.16, BOXC("#C79A45")));
    g.add(parcel);
    const dev = devices["phone-photo-shark"];
    const from = sc.toLocal(dev, V3(0, 0.19, 0));
    // at rest the phone lies on its back, top towards the back of the board
    const rest = { p: V3(-0.6, 0.04, -1.02), q: new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0)) };
    const s0 = (0.34 / 0.74) * from.s;
    const slot = (k: number) => V3(0.2 - 0.24 + k * 0.16, 0.1, 0.05);
    const appParts = [screen, state, iso, crate, lid];
    const a = new Vector3();
    const b = new Vector3();
    const quad = (p0: Vector3, p1: Vector3, p2: Vector3, u: number, out: Vector3) =>
      out.set(0, 0, 0).addScaledVector(p0, (1 - u) * (1 - u)).addScaledVector(p1, 2 * (1 - u) * u).addScaledVector(p2, u * u);
    const isoAt = V3(0.93, 0.32, 0.05);
    const crateAt = V3(0.88, 0.24, 0.98);
    const serverAt = V3(-0.55, 0.6, 1.0);
    sc.hide = [dev];
    sc.update = (t) => {
      // it flies from the desk (behind the plinth), so the plinth unfolds once it has landed
      const lift = smoother(seg(t, 0, 0.38));
      phone.position.lerpVectors(from.p, rest.p, lift);
      phone.position.y += Math.sin(Math.PI * lift) * 0.25;
      phone.quaternion.slerpQuaternions(from.q, rest.q, lift);
      phone.scale.setScalar(lerp(s0, 1, lift));
      root.scale.setScalar(Math.max(0.001, smoother(seg(t, 0.36, 0.52))));
      for (const [m, t0] of parts) m.scale.setScalar(Math.max(0.001, smoother(seg(t, t0, t0 + 0.16))));
      lid.position.set(0.88, 0.2, 0.82);
      lid.scale.copy(crate.scale);
      // the screen comes forward off the phone
      screen.position.z = 0.032 + 0.1 * smoother(seg(t, 0.4, 0.55));
      // photos drop from the screen, over the database, into the queue
      const screenAt = phone.position.clone().add(a.set(0, 0.16, 0));
      cards.forEach((c, k) => {
        const t0 = 0.58 + k * 0.06;
        const u = seg(t, t0, t0 + 0.28);
        const t1 = 1.8 + k * 0.07;
        const u1 = seg(t, t1, t1 + 0.16);
        const u2 = seg(t, t1 + 0.16, t1 + 0.32);
        c.visible = t >= t0 && u2 < 1;
        if (t < t1) quad(screenAt, V3(-0.62, 0.7, 0.12), slot(k), smoother(u), c.position);
        else if (u1 < 1) quad(slot(k), V3(0.62, 0.55, 0.05), isoAt, smoother(u1), c.position);
        else quad(isoAt, V3(0.95, 0.6, 0.5), crateAt, smoother(u2), c.position);
        c.scale.setScalar(Math.max(0.001, (t < t0 + 0.05 ? smoother(seg(t, t0, t0 + 0.05)) : 1) * (1 - 0.7 * u2)));
      });
      db.material.color.setScalar(1 + [0, 1, 2, 3].reduce((acc, k) => acc + 0.45 * bump(t, 0.72 + k * 0.06), 0));
      // the app is killed and comes back; the database and the queue stay lit
      const dark = smoother(seg(t, 1.08, 1.2)) - smoother(seg(t, 1.45, 1.58));
      for (const m of appParts) m.material.color.setScalar(1 - 0.72 * dark);
      // a network, then the isolate empties the queue into the upload pipeline
      bars.forEach((bar, i) => {
        bar.visible = t >= 0.6;
        bar.material.color.setScalar(t >= 1.62 + i * 0.04 ? 1 : 0.28);
      });
      iso.scale.y *= 1 + 0.12 * Math.sin(Math.PI * seg(t, 1.8, 2.25));
      lid.rotation.x = -1.9 * (1 - smoother(seg(t, 2.18, 2.3)));
      parcel.visible = t >= 2.28;
      const hop = seg(t, 2.3, 2.5);
      quad(b.set(0.88, 0.3, 0.98), V3(0.15, 1.1, 0.95), serverAt, smoother(hop), parcel.position);
      parcel.scale.setScalar(Math.max(0.001, 1 - 0.5 * smoother(seg(t, 2.42, 2.5))));
      server.material.color.setScalar(1 + 0.6 * bump(t, 2.5, 0.05));
    };
    const deadAt = (t: number) => t > 1.12 && t < 1.5;
    sc.labels = [
      { layer: "ui", at: () => phone.localToWorld(V3(0, 0.37, 0.03)), side: "above", show: 0.42, dim: deadAt },
      { layer: "state", at: () => state.localToWorld(V3(0, 0.22, -0.16)), side: "above", show: 0.5, dim: deadAt },
      { layer: "db", at: () => db.localToWorld(V3(0, 0.21, -0.2)), side: "above", show: 0.55 },
      { layer: "queue", at: () => queue.localToWorld(V3(0, 0.08, -0.15)), side: "above", show: 0.6 },
      { layer: "worker", at: () => iso.localToWorld(V3(0, 0, 0.16)), side: "below", show: 0.64, dim: deadAt },
      { layer: "upload", at: () => crate.localToWorld(V3(0, 0, 0.16)), side: "below", show: 0.68, dim: deadAt },
      { layer: "server", at: () => server.localToWorld(V3(0, 0, 0.15)), side: "below", show: 0.72 },
    ];
  },
};
