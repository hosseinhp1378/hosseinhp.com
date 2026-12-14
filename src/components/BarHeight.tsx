"use client";

import { useEffect } from "react";

// The bar's real height as --bar-h on every page, so jumps and focus land
// clear of it. globals.css guesses it until this runs; the world measures it
// too. The bar grows when its words wrap, or with a larger text size.
export function BarHeight() {
  useEffect(() => {
    const bar = document.getElementById("bar");
    if (!bar) return;
    const root = document.documentElement;
    const o = new ResizeObserver(() => root.style.setProperty("--bar-h", `${bar.getBoundingClientRect().height}px`));
    o.observe(bar);
    return () => o.disconnect();
  }, []);
  return null;
}
