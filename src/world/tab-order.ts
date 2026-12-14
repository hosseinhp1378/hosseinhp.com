// Tab follows the screen (DESIGN.md, section 13): only the place the camera
// rests on takes part in Tab. Elsewhere its pins' group goes inert (index.ts,
// posters.ts), but its words stay readable to a screen reader, so their links
// and buttons only leave the Tab order, here.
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
  // a control with its own tabindex keeps it
  for (const el of panel.querySelectorAll<HTMLElement>(CONTROLS)) {
    if (el.hasAttribute("tabindex")) continue;
    el.tabIndex = -1;
    el.setAttribute("data-untab", "");
  }
}
