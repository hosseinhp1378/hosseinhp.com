import { getContent } from "@/content";
import type { PlaceId, ProjectSlug } from "@/content/types";

/** The places in journey order. A place's index is the mark's `data-at`. */
export const PLACES: readonly PlaceId[] = ["home", "desk", "gym", "door"];

/** How far each place's heading turns, with the camera (DESIGN.md, section 3). */
export const HEADING_TURN: Record<PlaceId, number> = { home: 12, desk: -10, gym: 0, door: -12 };

/** The place a project belongs to: the one whose prop or card opens it. Home when none does. */
export function placeOfProject(slug: ProjectSlug): PlaceId {
  for (const place of getContent().world.places) {
    const opened = place.props.some((p) => p.opens && "project" in p.opens && p.opens.project === slug);
    if (opened || place.cards.some((c) => c.projects?.includes(slug))) return place.id;
  }
  return "home";
}
