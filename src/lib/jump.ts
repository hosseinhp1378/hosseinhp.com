import type { PlaceId } from "@/content/types";

/**
 * Jumps to a place on the home page: its article in the world when the world
 * runs, or its section in the document. The world reads the jump from the hash
 * change, and cuts to a far place with a short dim (DESIGN.md, section 6).
 */
export function jumpTo(id: PlaceId) {
  const root = document.documentElement;
  const target = document.getElementById(root.classList.contains("world-on") ? `world-${id}` : id);
  history.replaceState(null, "", `#${id}`);
  dispatchEvent(new HashChangeEvent("hashchange"));
  target?.scrollIntoView({ block: "start" });
}
