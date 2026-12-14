// Tab follows the screen (DESIGN.md, section 7): only the place the camera
// rests on takes part in Tab. Elsewhere its pins' group goes inert (index.ts,
// posters.ts), but its words stay readable to a screen reader, so their links
// and buttons only leave the Tab order, here. So does what's above the world
// while a place rests.
const CONTROLS = "a[href], button, summary";

/** Puts a place's words in the Tab order, or takes them out. */
export function setTabbable(panel: HTMLElement, on: boolean) {
  const state = on ? "on" : "off";
  if (panel.dataset.tab === state) return;
  panel.dataset.tab = state;
  if (on) {
    for (const el of panel.querySelectorAll<HTMLElement>("[data-untab]")) {
      el.removeAttribute("tabindex");
      el.removeAttribute("data-untab");
    }
    return;
  }
  // a control with its own tabindex keeps it, and a dialog keeps its own order
  for (const el of panel.querySelectorAll<HTMLElement>(CONTROLS)) {
    if (el.hasAttribute("tabindex") || el.closest("dialog")) continue;
    el.tabIndex = -1;
    el.setAttribute("data-untab", "");
  }
}

/**
 * While a place rests, what's above the world is off screen, so it leaves the
 * Tab order too: the intro with its Lite switch, and the bar once it's too
 * tall to stick. Tab from the bar then goes to the place, not back up the page.
 */
export function setAboveTabbable(on: boolean) {
  const intro = document.getElementById("top-intro");
  if (intro) setTabbable(intro, on);
  const bar = document.getElementById("bar");
  if (bar) setTabbable(bar, on || !document.documentElement.classList.contains("bar-loose"));
}
