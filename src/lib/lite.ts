// Lite mode lives on <html>'s class list. Its switch sits under the intro
// (src/components/world/WorldLoader.tsx); the Quick menu asks for the same
// toggle with this event, so both always agree.
export const LITE_TOGGLE = "lite-toggle";
export const isLite = () => document.documentElement.classList.contains("lite");
