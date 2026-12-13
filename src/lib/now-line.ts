import type { PlaceId, Rhythm } from "@/content/types";

/**
 * The now line (DESIGN.md, section 10, "Intro"): "It's {day}, {time} in
 * Padova." and where he usually is at that hour, from his week in Padova's time
 * zone. It also puts that place on <html> as `data-usually`, for the map. The
 * weekday is read in English only to index the content's own day names, so
 * another language just brings its own.
 */

/** His week, in the small shape the line's code reads. */
export type NowData = {
  tz: string;
  now: string;
  days: string[];
  slots: { d: number[]; f: number; t: number; p: PlaceId; l: string }[];
  other: { p: PlaceId; l: string };
};

export const nowData = (r: Rhythm): NowData => ({
  tz: r.timeZone,
  now: r.now,
  days: r.days,
  slots: r.slots.map((s) => ({ d: s.days, f: s.from, t: s.to, p: s.place, l: s.line })),
  other: { p: r.otherwise.place, l: r.otherwise.line },
});

/**
 * Fills the line, then moves it on with the clock every 30 s. The page inlines
 * this function from its source text (nowLineScript), so it must use nothing
 * from outside itself.
 */
export function fillNowLine(R: NowData) {
  const set = () => {
    const el = document.getElementById("now-line");
    if (!el) return;
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: R.tz, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
    const d = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    const h = get("hour");
    const m = get("minute");
    const n = Number(h) * 60 + Number(m);
    const s = R.slots.find((x) => x.d.includes(d) && n >= x.f && n < x.t) ?? R.other;
    const b = document.createElement("b");
    b.textContent = R.now.replace("{day}", R.days[d]).replace("{time}", `${h}:${m}`);
    el.replaceChildren(b, ` ${s.l}`);
    document.documentElement.setAttribute("data-usually", s.p);
  };
  set();
  // One clock for the document: it finds the line again on every tick, so a
  // home page the client router renders later needs no second one.
  const g = globalThis as { nowLineClock?: boolean };
  if (!g.nowLineClock) {
    g.nowLineClock = true;
    setInterval(set, 30000);
  }
}

/**
 * The inline script, right after the line's element: the line is there before
 * the first paint and never shifts the page. The client router never runs it,
 * so NowLineAfterNav fills the line in that case.
 */
export function nowLineScript(r: Rhythm): string {
  return `(${fillNowLine.toString()})(${JSON.stringify(nowData(r)).replace(/</g, "\\u003c")});`;
}
