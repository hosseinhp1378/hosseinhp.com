// Every prop drawn in the world and what it claims (CONSTRAINTS.md floor:
// every prop is a claim). scripts/check-copy.mjs fails when a prop in
// src/content/<lang>/world.ts has no entry here, or an entry has no prop.
// `source` points at the owner's answers (OWNER: the Phase 1 interview of
// 2026-12-10, recorded in .private/NOTES.md), at lines in the private fact
// base (PF), or says "neutral" for scenery that claims nothing.

export interface PropClaim {
  /** The prop's id in world.ts. */
  id: string;
  claim: string;
  source: string;
}

const OWNER = "owner, 2026-12-10";

export const props: PropClaim[] = [
  // Home
  {
    id: "shelf",
    claim: "He completed two Claude Academy courses and the freeCodeCamp certificate, and is learning Python",
    source: `${OWNER}; PF:34-36, PF:40, PF:941`,
  },
  {
    id: "laptop",
    claim: "His side projects, from his free time: Crypto Alerts & Alarms and Flutter Cortex (he chose both for the laptop)",
    source: `${OWNER}; PF:361-406, PF:423-442`,
  },
  {
    id: "gaming",
    claim: "He plays tactical shooters on a desktop PC: a PC, a monitor, a keyboard, a mouse and a headset",
    source: OWNER,
  },
  { id: "window", claim: "Nothing", source: "neutral" },
  { id: "lamp", claim: "Nothing", source: "neutral" },
  { id: "sofa", claim: "Nothing", source: "neutral" },

  // Desk
  {
    id: "macbook",
    claim: "His work machine is a MacBook with an external monitor; how he works at CodeBeeX",
    source: `${OWNER}; PF:51, PF:454-456, PF:621, PF:774`,
  },
  { id: "tab-parts-creator", claim: "He built Parts Creator, a web app inside Odoo", source: "PF:126-155" },
  { id: "tab-pricer", claim: "He built Pricer, a web app inside Odoo", source: "PF:276-300" },
  { id: "tab-multiplier-analysis", claim: "He led Multiplier Analysis, a web app inside Odoo", source: "PF:247-272" },
  { id: "phone-photo-shark", claim: "He tests on Android phones; he led Photo Shark", source: `${OWNER}; PF:71-103` },
  { id: "phone-yard-manager", claim: "He tests on Android phones; he built Yard Manager", source: `${OWNER}; PF:208-243` },
  {
    id: "zebra",
    claim: "A Zebra handheld is on his desk; Inventory Genius reads its laser scanner",
    source: `${OWNER}; PF:668`,
  },
  { id: "iphone", claim: "He tests on an iPhone Pro, drawn with its three lenses", source: `${OWNER}; the Pro: owner, 2026-12-14` },
  { id: "desk-lamp", claim: "Nothing", source: "neutral" },
  { id: "chair", claim: "Nothing", source: "neutral" },
  { id: "office-window", claim: "Nothing", source: "neutral" },
  { id: "office-desk", claim: "Nothing", source: "neutral" },

  // Gym
  {
    id: "court",
    claim: "He plays in a school gym in Padova (a generic court, net, high windows and wall bars; the school is never named)",
    source: OWNER,
  },
  {
    id: "banner",
    claim: "His team is Trip2Islanda, drawn as a banner in its colours (navy, orange and cream), with no logo",
    source: OWNER,
  },
  {
    id: "jersey",
    claim: "He's the team's libero; a libero wears a jersey that contrasts with the team's",
    source: `${OWNER} (libero); volleyball rules (the libero's contrasting jersey)`,
  },
  {
    id: "scoreboard",
    claim: "This visit's score, and his three headline results (results in site.ts)",
    source: "facts.ts: ps.images, pc.time, ca.users",
  },
  { id: "gym-lights", claim: "Nothing", source: "neutral" },
  {
    id: "teammates",
    claim: "Nothing beyond the team: three generic figures in navy, with no faces and no numbers, nobody could recognise",
    source: "neutral (WORLD.md: teammates, if drawn, are generic figures)",
  },
  { id: "ball", claim: "Nothing (the ball the visitor serves)", source: "neutral" },

  // Door
  { id: "front-door", claim: "Nothing (his front door, not identifiable)", source: "neutral" },
  { id: "letterbox", claim: "His email address, contact@hosseinhp.com", source: "PF:12" },
  { id: "envelope", claim: "His CV, the Software Engineer variant", source: "NOTES, Phase 0 decisions (2026-12-08); its site copy: NOTES, Phase 1 gate decisions (2026-12-10)" },
  { id: "porch-lamp", claim: "Nothing", source: "neutral" },
  { id: "hall", claim: "Nothing (the hall behind the open door)", source: "neutral" },
];
