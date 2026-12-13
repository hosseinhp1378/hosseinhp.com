// Home (DESIGN.md, section 10, "Home cards"): three pins in the room, the
// shelf, the laptop and the gaming setup, each open a short card in the place's
// words. Opening one focuses it without scrolling; Close, Escape or the same
// pin closes it and gives the focus back to the pin, and another pin swaps it.
// While a card is open the camera eases towards its prop (the home nudge),
// except with reduced motion.
import { Vector3 } from "three";

type HomeCtx = {
  /** The place's overlay group, with its pins. */
  group: HTMLElement;
  /** The place's panel: its words, and the cards that take their place. */
  panel: HTMLElement;
  /** Whether the camera rests at home: a pin works only then. */
  atHome: () => boolean;
  reduced: () => boolean;
  anchorOf: (id: string) => Vector3;
  animate: (step: (dt: number) => boolean) => void;
  signal: AbortSignal;
};

export function makeHome(ctx: HomeCtx) {
  const words = ctx.panel.querySelector<HTMLElement>(".words");
  const open: { card: HTMLElement | null; pin: HTMLButtonElement | null } = { card: null, pin: null };
  const nudge = { v: 0, to: 0, prop: new Vector3() };

  const nudgeStep = (dt: number) => {
    nudge.v += (nudge.to - nudge.v) * (1 - Math.exp(-dt * 6));
    if (Math.abs(nudge.to - nudge.v) < 0.002) {
      nudge.v = nudge.to;
      return false;
    }
    return true;
  };

  const close = (returnFocus = true) => {
    const { card, pin } = open;
    if (!card) return;
    card.hidden = true;
    if (words) words.hidden = false;
    pin?.setAttribute("aria-expanded", "false");
    open.card = null;
    open.pin = null;
    nudge.to = 0;
    ctx.animate(nudgeStep);
    if (returnFocus && pin) pin.focus({ preventScroll: true });
  };

  const openFor = (pin: HTMLButtonElement) => {
    if (!ctx.atHome()) return;
    if (open.pin === pin) {
      close();
      return;
    }
    if (open.card) close(false);
    const card = document.getElementById(pin.getAttribute("aria-controls") ?? "");
    if (!card) return;
    if (words) words.hidden = true;
    card.hidden = false;
    pin.setAttribute("aria-expanded", "true");
    open.card = card;
    open.pin = pin;
    card.focus({ preventScroll: true });
    nudge.prop.copy(ctx.anchorOf(pin.dataset.prop ?? ""));
    nudge.to = ctx.reduced() ? 0 : 1;
    ctx.animate(nudgeStep);
  };

  const { signal } = ctx;
  for (const pin of ctx.group.querySelectorAll<HTMLButtonElement>("button.pin")) {
    pin.addEventListener("click", () => openFor(pin), { signal });
  }
  for (const b of ctx.panel.querySelectorAll<HTMLButtonElement>(".card .close")) {
    b.addEventListener("click", () => close(), { signal });
  }
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && open.card) close();
    },
    { signal },
  );

  /** The nudge: the view moves 35% of the way to the prop's marker and dollies 12% closer, only near home. */
  const nudgePose = (live: { pos: Vector3; target: Vector3 }, u: number) => {
    const k = nudge.v * Math.max(0, Math.min(1, 1 - Math.abs(u - 1) * 8));
    if (k <= 0) return;
    const d = nudge.prop.clone().sub(live.target);
    live.target.addScaledVector(d, 0.35 * k);
    live.pos.addScaledVector(d, 0.35 * k);
    live.pos.lerp(live.target, 0.12 * k);
  };

  return {
    close,
    nudgePose,
    get isOpen() {
      return open.card !== null;
    },
  };
}
