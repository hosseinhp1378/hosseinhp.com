import Link from "next/link";
import type { CSSProperties } from "react";

// The 404 page's map (WORLD.md, "Extras"): the site from above, as a tactical
// map. The home page is the house, the other pages are rooms on two wings off
// one corridor, and the visitor stands outside the walls with a dashed way back
// in. The grid with its coordinates, the north arrow and the marker with its
// view cone hint at tactical shooters; no game's names, maps or art. Every room
// is a real link laid over the drawing, so its name wraps and its focus ring
// shows, and the drawing itself is hidden from screen readers. The wings split
// their length between however many pages there are, so a new page gets a room.
// The colours are fixed, as on the Map dialog's plan: it's a drawing on paper
// in both schemes.

type Page = { href: string; label: string };
type Rect = [x: number, y: number, w: number, h: number];
type Side = "top" | "right" | "bottom" | "left";
type Room = Page & { rect: Rect; kind: "home" | "page" | "work"; door: Side };
type Plan = {
  W: number;
  H: number;
  /** Where the grid starts, and its columns and rows. */
  grid: { x0: number; y0: number; cols: number; rows: number };
  wall: Rect;
  /** The gap in the outer wall the way back goes through. */
  gap: [x1: number, y1: number, x2: number, y2: number];
  rooms: Room[];
  you: [x: number, y: number];
  /** Where the visitor looks, in degrees (0 is up, clockwise). */
  facing: number;
  label: [x: number, y: number];
  route: string;
  north: [x: number, y: number];
};

const COLOURS = {
  terrain: "#DCD5C6",
  floor: "#F1EDE4",
  home: "#D6A24C",
  page: "#E8E2D5",
  work: "#E3B4A0",
  ink: "#1B2333",
  ink2: "#4A5366",
  grid: "rgba(27, 35, 51, 0.13)",
  route: "#E9661F",
};

/** `n` lengths from a to b with `gap` between them, as [start, length]. */
const split = (a: number, b: number, n: number, gap: number): [number, number][] => {
  const len = (b - a - gap * (n - 1)) / n;
  return Array.from({ length: n }, (_, i) => [a + i * (len + gap), len]);
};

const isWork = (p: Page) => p.href.startsWith("/work/");

/** Wide screens: the house on the left, the corridor running in from the right, a wing on each side of it. */
function widePlan(home: Page, pages: Page[], work: Page[]): Plan {
  return {
    W: 720,
    H: 440,
    grid: { x0: 24, y0: 24, cols: 8, rows: 5 },
    wall: [40, 40, 580, 370],
    gap: [620, 211, 620, 239],
    rooms: [
      { ...home, rect: [56, 56, 200, 338], kind: "home", door: "right" },
      ...split(270, 604, pages.length, 10).map(([x, w], i): Room => ({ ...pages[i], rect: [x, 56, w, 145], kind: "page", door: "bottom" })),
      ...split(270, 604, work.length, 10).map(([x, w], i): Room => ({ ...work[i], rect: [x, 249, w, 145], kind: "work", door: "top" })),
    ],
    you: [676, 322],
    facing: -38,
    label: [668, 366],
    route: "M667 309 L641 238 L620 225 L262 225",
    north: [676, 78],
  };
}

/** Phones: the house at the top, the corridor running up from the bottom, a wing on each side of it. */
function tallPlan(home: Page, pages: Page[], work: Page[]): Plan {
  return {
    W: 360,
    H: 650,
    grid: { x0: 22, y0: 22, cols: 4, rows: 7 },
    wall: [36, 36, 308, 538],
    gap: [176, 574, 204, 574],
    rooms: [
      { ...home, rect: [50, 50, 280, 120], kind: "home", door: "bottom" },
      ...split(200, 560, pages.length, 10).map(([y, h], i): Room => ({ ...pages[i], rect: [50, y, 126, h], kind: "page", door: "right" })),
      ...split(200, 560, work.length, 10).map(([y, h], i): Room => ({ ...work[i], rect: [204, y, 126, h], kind: "work", door: "left" })),
    ],
    you: [190, 614],
    facing: 0,
    label: [272, 614],
    route: "M190 602 L190 176",
    north: [62, 612],
  };
}

/** A room's doorway: a gap in the wall on the corridor's side, drawn in the floor's colour. */
function doorway([x, y, w, h]: Rect, side: Side) {
  const half = 9;
  const [x1, y1, x2, y2] =
    side === "top"
      ? [x + w / 2 - half, y, x + w / 2 + half, y]
      : side === "bottom"
        ? [x + w / 2 - half, y + h, x + w / 2 + half, y + h]
        : side === "left"
          ? [x, y + h / 2 - half, x, y + h / 2 + half]
          : [x + w, y + h / 2 - half, x + w, y + h / 2 + half];
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLOURS.floor} strokeWidth="4" />;
}

function Drawing({ plan, className, north, you }: { plan: Plan; className: string; north: string; you: string }) {
  const { W, H, grid, wall, gap } = plan;
  const cw = (W - grid.x0) / grid.cols;
  const ch = (H - grid.y0) / grid.rows;
  const home = plan.rooms[0];
  const [hx, hy, hw, hh] = home.rect;
  // the day's four places, as on the Map: small numbered stops inside the house
  const stops = [0.22, 0.42, 0.62, 0.82].map((t, i): [number, number] =>
    hw > hh ? [hx + hw * t, hy + hh * (i % 2 ? 0.66 : 0.4)] : [hx + hw * (i % 2 ? 0.66 : 0.34), hy + hh * t],
  );
  const [ux, uy] = plan.you;
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <defs>
        <marker id={`${className}-head`} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={COLOURS.route} />
        </marker>
      </defs>
      <rect width={W} height={H} fill={COLOURS.terrain} />
      {/* the walls' floor, then the grid over everything, as on a printed map */}
      <rect x={wall[0]} y={wall[1]} width={wall[2]} height={wall[3]} fill={COLOURS.floor} />
      {Array.from({ length: grid.cols + 1 }, (_, i) => (
        <line key={`c${i}`} x1={grid.x0 + i * cw} y1={grid.y0} x2={grid.x0 + i * cw} y2={H} stroke={COLOURS.grid} />
      ))}
      {Array.from({ length: grid.rows + 1 }, (_, i) => (
        <line key={`r${i}`} x1={grid.x0} y1={grid.y0 + i * ch} x2={W} y2={grid.y0 + i * ch} stroke={COLOURS.grid} />
      ))}
      <g fill={COLOURS.ink2} fontSize="11" fontWeight="700" textAnchor="middle">
        {Array.from({ length: grid.cols }, (_, i) => (
          <text key={`l${i}`} x={grid.x0 + (i + 0.5) * cw} y={grid.y0 - 8}>
            {String.fromCharCode(65 + i)}
          </text>
        ))}
        {Array.from({ length: grid.rows }, (_, i) => (
          <text key={`n${i}`} x={grid.x0 / 2} y={grid.y0 + (i + 0.5) * ch + 4}>
            {i + 1}
          </text>
        ))}
      </g>
      {plan.rooms.map((r) => (
        <rect key={r.href} x={r.rect[0]} y={r.rect[1]} width={r.rect[2]} height={r.rect[3]} fill={COLOURS[r.kind]} stroke={COLOURS.ink} strokeWidth="2" />
      ))}
      {plan.rooms.map((r) => (
        <g key={`d${r.href}`}>{doorway(r.rect, r.door)}</g>
      ))}
      <g fill="none" stroke={COLOURS.ink} strokeWidth="1.5" strokeDasharray="2 4" strokeLinecap="round">
        <path d={`M${stops.map((s) => s.join(" ")).join(" L")}`} />
      </g>
      {stops.map(([x, y], i) => (
        <g key={`s${i}`}>
          <circle cx={x} cy={y} r="9" fill="#FBFAF6" stroke={COLOURS.ink} strokeWidth="1.5" />
          <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill={COLOURS.ink}>
            {i + 1}
          </text>
        </g>
      ))}
      {/* the outer walls, with the gap the way back goes through */}
      <rect x={wall[0]} y={wall[1]} width={wall[2]} height={wall[3]} fill="none" stroke={COLOURS.ink} strokeWidth="5" />
      <line x1={gap[0]} y1={gap[1]} x2={gap[2]} y2={gap[3]} stroke={COLOURS.floor} strokeWidth="7" />
      <path d={plan.route} fill="none" stroke={COLOURS.route} strokeWidth="3" strokeDasharray="7 6" strokeLinecap="round" markerEnd={`url(#${className}-head)`} />
      {/* the visitor, off the map: a marker and its view cone */}
      <g transform={`translate(${ux} ${uy}) rotate(${plan.facing})`}>
        <path d="M0 0 L-26 -62 A67 67 0 0 1 26 -62 Z" fill={COLOURS.route} fillOpacity="0.28" />
        <circle r="10" fill={COLOURS.ink} stroke="#FBFAF6" strokeWidth="2.5" />
        <path d="M0 -15 L5 -8 L-5 -8 Z" fill={COLOURS.ink} />
      </g>
      <g transform={`translate(${plan.label[0]} ${plan.label[1]})`}>
        <rect x="-46" y="-12" width="92" height="24" rx="4" fill={COLOURS.ink} />
        <text y="4.5" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#FBFAF6">
          {you}
        </text>
      </g>
      <g transform={`translate(${plan.north[0]} ${plan.north[1]})`}>
        <circle r="17" fill="#FBFAF6" stroke={COLOURS.ink} strokeWidth="1.5" />
        <path d="M0 -12 L6 4 L0 0 L-6 4 Z" fill={COLOURS.ink} />
        <text y="15" textAnchor="middle" fontSize="9" fontWeight="800" fill={COLOURS.ink}>
          {north}
        </text>
      </g>
    </svg>
  );
}

/** A room's place on the map, in % of the drawing, for both shapes. */
const placeOf = (wide: Plan, tall: Plan, i: number) => {
  const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;
  const [x, y, w, h] = wide.rooms[i].rect;
  const [tx, ty, tw, th] = tall.rooms[i].rect;
  return {
    "--wx": pct(x, wide.W),
    "--wy": pct(y, wide.H),
    "--ww": pct(w, wide.W),
    "--wh": pct(h, wide.H),
    "--tx": pct(tx, tall.W),
    "--ty": pct(ty, tall.H),
    "--tw": pct(tw, tall.W),
    "--th": pct(th, tall.H),
  } as CSSProperties;
};

export function TacticalMap({ pages, label, north, you }: { pages: Page[]; label: string; north: string; you: string }) {
  const home = pages.find((p) => p.href === "/") ?? pages[0];
  const rest = pages.filter((p) => p !== home);
  const wide = widePlan(home, rest.filter((p) => !isWork(p)), rest.filter(isWork));
  const tall = tallPlan(home, rest.filter((p) => !isWork(p)), rest.filter(isWork));
  // the links in the sitemap's order, each at its room
  const order = pages.map((p) => wide.rooms.findIndex((r) => r.href === p.href));
  return (
    <nav id="site-plan" className="tmap" aria-label={label} tabIndex={-1}>
      <div className="tmap-frame">
        <Drawing plan={wide} className="tmap-wide" north={north} you={you} />
        <Drawing plan={tall} className="tmap-tall" north={north} you={you} />
        <ul>
          {order.map((i) => {
            const room = wide.rooms[i];
            return (
              <li key={room.href} style={placeOf(wide, tall, i)} className={`tmap-${room.kind}`}>
                <Link href={room.href}>{room.label}</Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
