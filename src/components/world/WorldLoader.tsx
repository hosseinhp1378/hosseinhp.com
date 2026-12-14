"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { LITE_KEY } from "@/lib/flags";
import { isLite, LITE_TOGGLE } from "@/lib/lite";
import type { World } from "@/world";

// Loads the world after the page's content (CONSTRAINTS.md: the world loads
// after LCP and never delays the content), and holds the Lite mode switch.
// WORLD_FLAGS (src/lib/flags.ts) sets <html>'s classes before the first paint, so the
// world's space is reserved from the start and never shifts the page.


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

/**
 * The world, or its posters where the world can't run (src/world/posters.ts).
 * A script that doesn't arrive (a weak network, or a new deploy under an open
 * page) gets the posters too; if those can't load either, the document is the
 * page, as in Lite mode. Leaving the page ends it all at its next step.
 */
function load(leaving: AbortSignal): Promise<World | null> {
  const posters = (): Promise<World | null> =>
    leaving.aborted ? Promise.resolve(null) : import("@/world/posters").then((m) => ({ resume: () => {}, stop: m.startPosters() }));
  // In two steps: three.js's core with the model, then the renderer and the
  // rest. In one, its scripts held the page for 80 ms at 4x CPU, and a tap
  // waited behind them.
  const world = webglWorks()
    ? import("@/world/model")
        .then(() => new Promise((done) => setTimeout(done, 0)))
        .then(() => import("@/world"))
        // null: the renderer failed after all (the posters instead), or the page left
        .then(async (m) => (await m.startWorld(leaving)) ?? posters())
    : posters();
  return world.catch(posters).catch(() => {
    document.documentElement.classList.remove("world-on");
    return null;
  });
}

/** Starts the world once; a start that came to nothing can be tried again. */
function begin(world: { current: Promise<World | null> | null }, leaving: AbortSignal) {
  world.current ??= load(leaving).then((w) => {
    if (!w) world.current = null;
    return w;
  });
  return world.current;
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
  const leaving = useRef<AbortController | null>(null);

  // Before the first paint: the classes, if the inline script didn't set them.
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("world-on") && !root.classList.contains("lite")) setFlags();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const ac = new AbortController();
    leaving.current = ac;
    if (root.classList.contains("world-on")) {
      whenIdle(() => {
        if (!ac.signal.aborted) void begin(world, ac.signal);
      });
    }
    // Leaving the page through the client router: the world stops (or its
    // start-up does), and its classes go, since they belong to the home page.
    return () => {
      ac.abort();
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
    const signal = leaving.current?.signal;
    if (!next && signal) void begin(world, signal).then((w) => w?.resume());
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
