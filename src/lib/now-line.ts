import type { Rhythm } from "@/content/types";

/**
 * The now line (DESIGN.md, section 10, "Intro"): "It's {day}, {time} in
 * Padova." and where he usually is at that hour, from his week in Padova's time
 * zone. It runs inline, right after the line's element, so the line is there
 * before the first paint and never shifts the page, and every 30 s it moves on
 * with the clock. It also puts that place on <html> as `data-usually`, for the
 * map. The weekday is read in English only to index the content's own day
 * names, so another language just brings its own.
 */
export function nowLineScript(r: Rhythm): string {
  const data = JSON.stringify({
    tz: r.timeZone,
    now: r.now,
    days: r.days,
    slots: r.slots.map((s) => ({ d: s.days, f: s.from, t: s.to, p: s.place, l: s.line })),
    other: { p: r.otherwise.place, l: r.otherwise.line },
  }).replace(/</g, "\\u003c");
  return `(function(){var R=${data};function set(){var el=document.getElementById("now-line");if(!el)return;var p=new Intl.DateTimeFormat("en-US",{timeZone:R.tz,weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date());function g(t){for(var i=0;i<p.length;i++)if(p[i].type===t)return p[i].value;return""}var d=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(g("weekday")),h=g("hour"),m=g("minute"),n=Number(h)*60+Number(m),s=R.other;for(var i=0;i<R.slots.length;i++){var x=R.slots[i];if(x.d.indexOf(d)>=0&&n>=x.f&&n<x.t){s={p:x.p,l:x.l};break}}var b=document.createElement("b");b.textContent=R.now.replace("{day}",R.days[d]).replace("{time}",h+":"+m);el.replaceChildren(b," "+s.l);document.documentElement.setAttribute("data-usually",s.p)}set();setInterval(set,30000)})();`;
}
