// The mark (DESIGN.md, section 4): four dots, H in Morse code, one for each
// place in his day. The orange dot is him; in the bar it moves to the place on
// screen (src/world sets data-at). It's decorative: the name always sits beside it.

const R = 4.9;
const Y = 30.5;
const XS = [13.25, 25.75, 38.25, 50.75];

// A flat-shaded octagon, split into a lit half facing the upper left and a
// shaded half, like the faces of the world's model.
function octagon(cx: number) {
  const p = (deg: number, r = R) => {
    const a = (deg * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(Y - r * Math.sin(a)).toFixed(2)}`;
  };
  const m = R * Math.cos(Math.PI / 8);
  return {
    lit: [p(45, m), p(67.5), p(112.5), p(157.5), p(202.5), p(225, m)].join(" "),
    shade: [p(225, m), p(247.5), p(292.5), p(337.5), p(22.5), p(45, m)].join(" "),
  };
}
const DOTS = XS.map(octagon);

export function Mark({ at = 0, className }: { at?: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} data-at={at} aria-hidden="true" focusable="false">
      <rect x="2" y="5" width="60" height="57" rx="13" fill="#1B2333" />
      <rect x="3" y="3" width="58" height="55" rx="12" fill="#FBFAF6" stroke="#1B2333" strokeWidth="2" />
      {DOTS.map((d, i) => (
        <g key={XS[i]} className="dot" data-dot={i}>
          <polygon className="lit" points={d.lit} />
          <polygon className="shade" points={d.shade} />
        </g>
      ))}
    </svg>
  );
}
