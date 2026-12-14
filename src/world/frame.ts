// Where a place's words sit (DESIGN.md, Framing): in a column beside the model
// on wide screens and on phones held sideways, under it on other phones. The
// CSS mirrors these numbers: `.panel` from 1000 px, and the short-landscape
// state in globals.css.
import type { Rect } from "./camera";

/** True where the words sit in a column beside the model. */
export function sideBySide(W: number, H: number): boolean {
  return W >= 1000 || (W > H && H <= 500);
}

/** The model's free frame there: right of the words' column, under the bar. */
export function sideFrame(W: number, H: number, barH: number): Rect {
  if (W >= 1000) return { x0: 24 + 380 + 32, y0: barH + 28, x1: W - 32, y1: H - 28 };
  return { x0: 12 + 300 + 16, y0: barH + 10, x1: W - 12, y1: H - 10 };
}
