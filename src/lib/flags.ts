// The scripts that run before the first paint, as plain strings the layout and
// the home page inline. They set <html>'s classes and theme from what this
// device remembers, so nothing flashes or shifts when the page runs.

export const THEME_KEY = "theme";
export const LITE_KEY = "lite";

/**
 * Every page: `js` (controls that need JavaScript keep their space; without it
 * they're not there at all), and the remembered theme, if there is one.
 */
export const THEME_FLAG = `(function(){var d=document.documentElement;d.classList.add("js");var t=null;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){t=null}if(t==="light"||t==="dark")d.dataset.theme=t})();`;

/** The home page: `world-on`, or `lite` when chosen. */
export const WORLD_FLAGS = `(function(){var d=document.documentElement;d.classList.add("js");var l=false;try{l=localStorage.getItem("${LITE_KEY}")==="1"}catch(e){l=false}d.classList.add(l?"lite":"world-on")})();`;
