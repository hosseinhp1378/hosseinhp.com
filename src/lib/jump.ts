import type { PlaceId } from "@/content/types";
import { PLACES } from "@/lib/places";

/**
 * Jumps to a place on the home page: its article in the world when the world
 * runs, or its section in the document. The world reads the jump from the hash
 * change, and cuts to a far place with a short dim (DESIGN.md, section 6).
 * The focus follows once the place is there.
 */
export function jumpTo(id: PlaceId) {
  const root = document.documentElement;
  const world = root.classList.contains("world-on");
  const target = document.getElementById(world ? `world-${id}` : id);
  history.replaceState(null, "", `#${id}`);
  dispatchEvent(new HashChangeEvent("hashchange"));
  target?.scrollIntoView({ block: "start" });
  focusWhenThere(id, world);
}

let ticket = 0;

/**
 * Moves the focus to a place once the camera rests there: to its first pin,
 * inside a group named for the place, or to its heading where it has none (the
 * gym's stills). Without the world, to its section in the document. A key or a
 * press before then leaves the focus where the visitor put it, and so does a
 * place that hasn't come to rest in 5 s.
 */
function focusWhenThere(id: PlaceId, world: boolean) {
  const mine = ++ticket;
  const ac = new AbortController();
  const cancel = () => {
    ticket++;
    ac.abort();
  };
  addEventListener("keydown", cancel, { capture: true, signal: ac.signal });
  addEventListener("pointerdown", cancel, { capture: true, signal: ac.signal });
  const until = performance.now() + 5000;
  const step = () => {
    if (mine !== ticket) return;
    if (performance.now() > until) return ac.abort();
    const to = world ? placeFocus(id) : sectionFocus(id);
    if (!to) return void requestAnimationFrame(step);
    ac.abort();
    to.focus({ preventScroll: true });
  };
  // after the dialog that asked has given the focus back
  requestAnimationFrame(step);
}

function placeFocus(id: PlaceId): HTMLElement | null {
  if (!document.getElementById(`world-${id}`)?.hasAttribute("data-on")) return null;
  const group = document.querySelector<HTMLElement>(`.ovg[data-stop="${PLACES.indexOf(id)}"]`);
  const first = group && !group.inert ? group.querySelector<HTMLElement>("a[href], button") : null;
  return first ?? focusable(document.getElementById(`world-${id}-heading`));
}

function sectionFocus(id: PlaceId): HTMLElement | null {
  return focusable(document.getElementById(id));
}

/** An element the focus can be put on, though Tab never stops there. */
function focusable(el: HTMLElement | null): HTMLElement | null {
  if (el && !el.hasAttribute("tabindex")) el.tabIndex = -1;
  return el;
}
