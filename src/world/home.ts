// Home (DESIGN.md, section 10, "Home cards"): while a card is open the camera
// eases towards its prop, the home nudge, except with reduced motion. The cards
// themselves are src/world/cards.ts.
import { Vector3 } from "three";

export function makeNudge() {
  const nudge = { v: 0, to: 0, prop: new Vector3() };

  /** One step of the ease; false once it has arrived. */
  const step = (dt: number) => {
    nudge.v += (nudge.to - nudge.v) * (1 - Math.exp(-dt * 6));
    if (Math.abs(nudge.to - nudge.v) < 0.002) {
      nudge.v = nudge.to;
      return false;
    }
    return true;
  };

  /** Towards a prop's marker, or back (`at` null). */
  const towards = (at: Vector3 | null, reduced: boolean) => {
    if (at) nudge.prop.copy(at);
    nudge.to = at && !reduced ? 1 : 0;
  };

  /** The view moves 35% of the way to the prop's marker and dollies 12% closer, only near home. */
  const apply = (live: { pos: Vector3; target: Vector3 }, u: number) => {
    const k = nudge.v * Math.max(0, Math.min(1, 1 - Math.abs(u - 1) * 8));
    if (k <= 0) return;
    const d = nudge.prop.clone().sub(live.target);
    live.target.addScaledVector(d, 0.35 * k);
    live.pos.addScaledVector(d, 0.35 * k);
    live.pos.lerp(live.target, 0.12 * k);
  };

  return { step, towards, apply };
}
