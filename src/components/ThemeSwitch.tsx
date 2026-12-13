"use client";

import { useSyncExternalStore } from "react";

// The theme (DESIGN.md, section 2): Auto follows the device, Light and Dark
// stay as chosen, remembered on this device. It sits on `data-theme` on <html>,
// which THEME_FLAG (below) sets before the first paint, so a remembered choice
// never flashes the other scheme. The world's light never follows it: it
// follows the time of day.

const THEME_KEY = "theme";

/** Runs before the first paint on every page: the remembered theme, if there is one. */
export const THEME_FLAG = `(function(){var t=null;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){t=null}if(t==="light"||t==="dark")document.documentElement.dataset.theme=t})();`;

type Theme = "auto" | "light" | "dark";
const THEMES: readonly Theme[] = ["auto", "light", "dark"];

const subscribe = (onChange: () => void) => {
  const o = new MutationObserver(onChange);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => o.disconnect();
};
const read = (): Theme => {
  const t = document.documentElement.dataset.theme;
  return t === "light" || t === "dark" ? t : "auto";
};
const noChange = () => () => {};

type Props = { labels: { group: string } & Record<Theme, string> };

// Until hydration the buttons stay invisible and disabled, so readers without
// JavaScript never meet controls that do nothing.
export function ThemeSwitch({ labels }: Props) {
  const theme = useSyncExternalStore(subscribe, read, () => "auto");
  const ready = useSyncExternalStore(noChange, () => true, () => false);

  const choose = (next: Theme) => {
    const root = document.documentElement;
    if (next === "auto") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", next);
    try {
      if (next === "auto") localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, next);
    } catch {
      // storage blocked: the choice lasts for this visit only
    }
  };

  return (
    <div className="theme" style={ready ? undefined : { visibility: "hidden" }}>
      <span id="theme-label">{labels.group}</span>
      <div className="seg" role="group" aria-labelledby="theme-label">
        {THEMES.map((t) => (
          <button key={t} type="button" aria-pressed={theme === t} disabled={!ready} onClick={() => choose(t)}>
            {labels[t]}
          </button>
        ))}
      </div>
    </div>
  );
}
