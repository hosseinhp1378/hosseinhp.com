"use client";

import { useEffect, useSyncExternalStore } from "react";
import { restoreSound, setSound, soundOn, soundWorks } from "@/sound/bus";

// The sound switch (DESIGN.md, section 12): off by default, next to Lite mode.
// Its state lives on <html>'s class list, so the Quick menu's switch and this
// one always agree. Without Web Audio it says so instead.

const subscribe = (onChange: () => void) => {
  const o = new MutationObserver(onChange);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => o.disconnect();
};
const noChange = () => () => {};

export function SoundToggle({ label, unavailable }: { label: string; unavailable: string }) {
  const on = useSyncExternalStore(subscribe, soundOn, () => false);
  const works = useSyncExternalStore(noChange, soundWorks, () => true);

  useEffect(() => restoreSound(), []);

  if (!works) return <span className="sound-none">{unavailable}</span>;
  return (
    <button type="button" className="btn sound-toggle" aria-pressed={on} onClick={() => setSound(!on)}>
      {label}
    </button>
  );
}
