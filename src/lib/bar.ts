/**
 * The skim bar sticks to the top of the screen while it's at most a fifth of
 * its height. Taller, as with a large text size or on the smallest phones, it
 * scrolls away with the page (`.bar-loose` in globals.css) and leaves the
 * screen to the content: then it takes no space at the top.
 */
export function barIsLoose(bar: HTMLElement): boolean {
  return bar.getBoundingClientRect().height > innerHeight / 5;
}

/** The space the bar takes at the top of the screen, in px. */
export function barSpace(bar: HTMLElement): number {
  return barIsLoose(bar) ? 0 : bar.getBoundingClientRect().height;
}
