// A place's cards (DESIGN.md, section 10): a pin opens its card in place of
// the place's words. Opening one focuses it without scrolling; Close, Escape
// or the same pin closes it and gives the focus back to the pin, and another
// pin swaps it. A pin works only while the camera rests on its place. The
// place adds what goes with a card: home's nudge, the desk's exploded view.

type CardsCtx = {
  /** The place's overlay group, with its pins. */
  group: HTMLElement;
  /** The place's panel: its words, and the cards that take their place. */
  panel: HTMLElement;
  atPlace: () => boolean;
  signal: AbortSignal;
  onOpen?: (pin: HTMLElement, card: HTMLElement) => void;
  /** Runs before the focus goes back to the pin. */
  onClose?: () => void;
};

export function makeCards(ctx: CardsCtx) {
  const words = ctx.panel.querySelector<HTMLElement>(".words");
  const open: { card: HTMLElement | null; pin: HTMLElement | null } = { card: null, pin: null };

  const close = (returnFocus = true) => {
    const { card, pin } = open;
    if (!card) return;
    card.hidden = true;
    if (words) words.hidden = false;
    pin?.setAttribute("aria-expanded", "false");
    open.card = null;
    open.pin = null;
    ctx.onClose?.();
    if (returnFocus && pin) pin.focus({ preventScroll: true });
  };

  const openFor = (pin: HTMLElement) => {
    if (!ctx.atPlace()) return;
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
    ctx.onOpen?.(pin, card);
  };

  const { signal } = ctx;
  for (const pin of ctx.group.querySelectorAll<HTMLElement>("button.pin")) {
    pin.addEventListener("click", () => openFor(pin), { signal });
  }
  for (const b of ctx.panel.querySelectorAll<HTMLButtonElement>(".card .close")) {
    b.addEventListener("click", () => close(), { signal });
  }
  document.addEventListener(
    "keydown",
    (e) => {
      // a dialog over the page (the Map, the Quick menu) takes Escape for itself
      if (e.key === "Escape" && open.card && !document.querySelector("dialog[open]")) close();
    },
    { signal },
  );

  return {
    close,
    get isOpen() {
      return open.card !== null;
    },
  };
}
