"use client";

import { useEffect } from "react";
import { barIsLoose, barSpace } from "@/lib/bar";

// The space the bar takes as --bar-h on every page, so jumps and focus land
// clear of it. globals.css guesses it until this runs; the world measures it
// too. The bar grows when its words wrap, or with a larger text size, and past
// a fifth of the screen it stops sticking (src/lib/bar.ts).
export function BarHeight() {
  useEffect(() => {
    const bar = document.getElementById("bar");
    if (!bar) return;
    const root = document.documentElement;
    const fit = () => {
      root.classList.toggle("bar-loose", barIsLoose(bar));
      root.style.setProperty("--bar-h", `${barSpace(bar)}px`);
    };
    const o = new ResizeObserver(fit);
    o.observe(bar);
    addEventListener("resize", fit);
    return () => {
      o.disconnect();
      removeEventListener("resize", fit);
    };
  }, []);
  return null;
}
