"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { World } from "@/world";

// Loads the world after the page's content (CONSTRAINTS.md: the world loads
// after LCP and never delays the content), and holds the Lite mode switch.
// WORLD_FLAGS (below) sets <html>'s classes before the first paint, so the
// world's space is reserved from the start and never shifts the page.

const LITE_KEY = "lite";

/** Runs before the first paint: `js` always, then `world-on`, or `lite` when chosen. */
export const WORLD_FLAGS = `(function(){var d=document.documentElement;d.classList.add("js");var l=false;try{l=localStorage.getItem("${LITE_KEY}")==="1"}catch(e){l=false}d.classList.add(l?"lite":"world-on")})();`;

/** The same as WORLD_FLAGS, for a home page the client router rendered, where the inline script never ran. */
function setFlags() {
  const root = document.documentElement;
  let lite = false;
  try {
    lite = localStorage.getItem(LITE_KEY) === "1";
  } catch {
    lite = false;
  }
  root.classList.add("js", lite ? "lite" : "world-on");
}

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

  // Before the first paint: the classes, if the inline script didn't set them.
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("world-on") && !root.classList.contains("lite")) setFlags();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    let alive = true;
    if (root.classList.contains("world-on")) {
      whenIdle(() => {
        if (alive) world.current ??= import("@/world").then((m) => m.startWorld());
      });
    }
    // Leaving the page through the client router: the world stops, and its
    // classes go, since they belong to the home page.
    return () => {
      alive = false;
      const started = world.current;
      world.current = null;
      void started?.then((w) => w?.stop());
      root.classList.remove("world-on", "lite", "no-gl");
    };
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
