"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import type { PlaceId } from "@/content/types";

// The Map (DESIGN.md, section 10): the bar's Map opens a small overview of the
// day, the four places in order, with where the visitor is and where Hossein
// usually is right now. Every place is a link, so the map doubles as the
// contents for the keyboard and screen readers. Without JavaScript the control
// stays a link to the contents list in the document.
// "Right now" is the real clock, so the map says the time it goes by (the now
// line's sentence) and the rows leave out the story's times of day: at night
// he's usually at home, which the story visits in the morning.

type Place = { id: PlaceId; heading: string };
type Labels = { label: string; open: string; close: string; title: string; youAreHere: string; usuallyHere: string; closeShort: string };
type Props = { labels: Labels; places: Place[] };

const ORDER: PlaceId[] = ["home", "desk", "gym", "door"];

// The model from above (DESIGN.md, section 5: the base, the house, the office,
// the gym and its court, in metres), drawn into a 280x176 plan.
const planXY = (x: number, z: number): [number, number] => [19.1 + (x + 32.5) * 4.64, 10 + (z + 20) * 4.64];
const box = (x0: number, z0: number, x1: number, z1: number) => {
  const [a, b] = planXY(x0, z0);
  const [c, d] = planXY(x1, z1);
  return { x: a, y: b, width: c - a, height: d - b };
};
const STOPS = ([[-26, 2.4], [-7.1, 0.2], [8.4, -6.5], [-25.8, -6.0]] as const).map(([x, z]) => planXY(x, z));
const p = (pt: [number, number]) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`;
const ROUTE = `M${p(STOPS[0])} C${p(planXY(-20, 7))} ${p(planXY(-12, 6))} ${p(STOPS[1])} S${p(planXY(1, 12))} ${p(STOPS[2])} S${p(planXY(-10, -19))} ${p(STOPS[3])}`;

const noChange = () => () => {};

export function MapControl({ labels, places }: Props) {
  const ready = useSyncExternalStore(noChange, () => true, () => false);
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [marks, setMarks] = useState({ here: -1, usual: -1, when: "", where: "" });

  // Once open, the first place takes the focus.
  useEffect(() => {
    if (open) dialog.current?.querySelector<HTMLAnchorElement>("nav a")?.focus();
  }, [open]);

  const show = () => {
    const root = document.documentElement;
    // where the camera is: the place the mark's orange dot sits on, when the world runs
    const at = root.classList.contains("world-on") ? Number(document.querySelector<SVGElement>(".bar .mark")?.dataset.at ?? -1) : -1;
    // the now line as the intro says it: the day and the time in bold, then where he usually is
    const line = document.getElementById("now-line");
    const when = line?.querySelector("b")?.textContent ?? "";
    const where = (line?.textContent ?? "").slice(when.length).trim();
    setMarks({ here: at, usual: ORDER.indexOf((root.dataset.usually ?? "") as PlaceId), when, where });
    dialog.current?.showModal();
    setOpen(true);
  };

  const go = (e: MouseEvent<HTMLAnchorElement>, id: PlaceId) => {
    e.preventDefault();
    dialog.current?.close();
    const root = document.documentElement;
    const target = document.getElementById(root.classList.contains("world-on") ? `world-${id}` : id);
    history.replaceState(null, "", `#${id}`);
    // the world reads a jump from a hash change, and cuts to a far place with a short dim
    dispatchEvent(new HashChangeEvent("hashchange"));
    target?.scrollIntoView({ block: "start" });
    button.current?.focus({ preventScroll: true });
  };

  if (!ready) {
    return (
      <a className="btn" href="#map">
        {labels.label}
      </a>
    );
  }

  return (
    <>
      <button
        ref={button}
        className="btn"
        type="button"
        aria-haspopup="dialog"
        aria-controls="map-dialog"
        aria-expanded={open}
        aria-label={`${labels.label}: ${labels.open}`}
        onClick={show}
      >
        {labels.label}
      </button>
      <dialog
        ref={dialog}
        className="map"
        id="map-dialog"
        aria-labelledby="map-dialog-h"
        aria-describedby={marks.when ? "map-dialog-now" : undefined}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          // a click on the backdrop closes it
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="map-in">
          <div className="map-top">
            <h2 id="map-dialog-h">{labels.title}</h2>
            <button className="btn btn-quiet" type="button" aria-label={labels.close} onClick={() => dialog.current?.close()}>
              {labels.closeShort}
            </button>
          </div>
          <svg className="map-plan" viewBox="0 0 280 176" aria-hidden="true" focusable="false">
            <rect {...box(-32.5, -20, 19.6, 13.6)} rx="14" fill="#D7CFBF" stroke="#1C2436" strokeWidth="2" />
            <rect {...box(-29.4, -4.6, -22.6, 4.6)} fill="#D6A24C" stroke="#1C2436" strokeWidth="1.5" />
            <rect {...box(-14.5, -1.2, -3.5, 4.2)} fill="#E3B4A0" stroke="#1C2436" strokeWidth="1.5" />
            <rect {...box(-0.6, -17.5, 17.4, 10)} fill="#E8E2D5" stroke="#1C2436" strokeWidth="1.5" />
            <rect {...box(3.9, -13.5, 12.9, 4.5)} fill="#2F807A" />
            <path d={ROUTE} fill="none" stroke="#1C2436" strokeWidth="2" strokeDasharray="2 5" strokeLinecap="round" />
            {STOPS.map(([x, y], i) => {
              const here = i === marks.here;
              return (
                <g key={ORDER[i]}>
                  <circle cx={x} cy={y} r={here ? 11 : 9} fill={here ? "#1C2436" : "#FBFAF6"} stroke="#1C2436" strokeWidth="2" />
                  <text x={x} y={y + 4} textAnchor="middle" fontWeight="800" fontSize="12" fill={here ? "#FBFAF6" : "#1C2436"}>
                    {i + 1}
                  </text>
                  {i === marks.usual && <circle cx={x} cy={y} r="15" fill="none" stroke="#1C2436" strokeWidth="1.5" strokeDasharray="3 3" />}
                </g>
              );
            })}
          </svg>
          {marks.when && (
            <p className="map-now" id="map-dialog-now">
              <b>{marks.when}</b> {marks.where}
            </p>
          )}
          <nav aria-label={labels.label}>
            <ol>
              {places.map((place, i) => (
                <li key={place.id}>
                  <a href={`#${place.id}`} onClick={(e) => go(e, place.id)}>
                    <span className="num" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="t">
                      <b>{place.heading}</b>
                      {i === marks.here && <em className="here">{labels.youAreHere}</em>}
                      {i === marks.usual && <em>{labels.usuallyHere}</em>}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </dialog>
    </>
  );
}
