"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { isLite, LITE_TOGGLE } from "@/lib/lite";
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

/** Whether this browser gives a WebGL context, checked before the world's chunks download. */
function webglWorks() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") ?? c.getContext("webgl");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}

/** The world, or its posters where the world can't run (src/world/posters.ts). */
function load(): Promise<World | null> {
  if (!webglWorks()) return import("@/world/posters").then((m) => ({ resume: () => {}, stop: m.startPosters() }));
  // In two steps: three.js's core with the model, then the renderer and the
  // rest. In one, its scripts held the page for 80 ms at 4x CPU, and a tap
  // waited behind them.
  return import("@/world/model")
    .then(() => new Promise((done) => setTimeout(done, 0)))
    .then(() => import("@/world"))
    .then(async (m) => {
      const w = await m.startWorld();
      if (w) return w;
      // the renderer failed after all: the posters instead
      const p = await import("@/world/posters");
      return { resume: () => {}, stop: p.startPosters() };
    });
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
        if (alive) world.current ??= load();
      });
    }
    // Leaving the page through the client router: the world stops, and its
    // classes go, since they belong to the home page.
    return () => {
      alive = false;
      const started = world.current;
      world.current = null;
      void started?.then((w) => w?.stop());
      root.classList.remove("world-on", "lite", "no-gl", "posters");
    };
  }, []);

  const toggle = () => {
    const root = document.documentElement;
    const next = !isLite();
    try {
      localStorage.setItem(LITE_KEY, next ? "1" : "0");
    } catch {
      // storage blocked: the choice lasts for this visit only
    }
    root.classList.toggle("lite", next);
    root.classList.toggle("world-on", !next);
    if (!next) {
      world.current ??= load();
      void world.current.then((w) => w?.resume());
    }
  };

  // The Quick menu's switch asks for the same toggle.
  useEffect(() => {
    addEventListener(LITE_TOGGLE, toggle);
    return () => removeEventListener(LITE_TOGGLE, toggle);
  });

  return (
    <button type="button" className="btn lite-toggle" aria-pressed={lite} onClick={toggle}>
      {label}
    </button>
  );
}
