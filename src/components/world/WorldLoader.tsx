"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { World } from "@/world";

// Loads the world after the page's content (CONSTRAINTS.md: the world loads
// after LCP and never delays the content), and holds the Lite mode switch.
// WORLD_FLAGS (below) sets <html>'s classes before the first paint, so the
// world's space is reserved from the start and never shifts the page.

const LITE_KEY = "lite";

/** Runs before the first paint: `js` always, then `world-on`, or `lite` when chosen. */
export const WORLD_FLAGS = `(function(){var d=document.documentElement;d.classList.add("js");var l=false;try{l=localStorage.getItem("${LITE_KEY}")==="1"}catch(e){l=false}d.classList.add(l?"lite":"world-on")})();`;

function whenIdle(run: () => void) {
  const go = () => ("requestIdleCallback" in window ? requestIdleCallback(run, { timeout: 2500 }) : setTimeout(run, 200));
  if (document.readyState === "complete") go();
  else addEventListener("load", go, { once: true });
}

// Lite mode lives on <html>'s class list, so the switch reads it from there.
const subscribe = (onChange: () => void) => {
  const o = new MutationObserver(onChange);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => o.disconnect();
};
const isLite = () => document.documentElement.classList.contains("lite");

export function WorldLoader({ label }: { label: string }) {
  const lite = useSyncExternalStore(subscribe, isLite, () => false);
  const world = useRef<Promise<World | null> | null>(null);

  useEffect(() => {
    if (!document.documentElement.classList.contains("world-on")) return;
    whenIdle(() => {
      world.current ??= import("@/world").then((m) => m.startWorld());
    });
  }, []);

  const toggle = () => {
    const root = document.documentElement;
    const next = !lite;
    try {
      localStorage.setItem(LITE_KEY, next ? "1" : "0");
    } catch {
      // storage blocked: the choice lasts for this visit only
    }
    root.classList.toggle("lite", next);
    root.classList.toggle("world-on", !next);
    if (!next) {
      world.current ??= import("@/world").then((m) => m.startWorld());
      void world.current.then((w) => w?.resume());
    }
  };

  return (
    <button type="button" className="btn lite-toggle" aria-pressed={lite} onClick={toggle}>
      {label}
    </button>
  );
}
