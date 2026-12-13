import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { world } from "../content/en/world.ts";
import { nowLineScript } from "./now-line.ts";

// The now line's script, run against a fixed moment: the right day, the right
// time in Padova, and the right line from his week (WORLD.md, "Where I usually
// am right now").
function at(iso: string) {
  const out = { text: "", usually: "" };
  const line = {
    replaceChildren: (...nodes: (string | { textContent: string })[]) => {
      out.text = nodes.map((n) => (typeof n === "string" ? n : n.textContent)).join("");
    },
  };
  const document = {
    getElementById: () => line,
    createElement: () => ({ textContent: "" }),
    documentElement: {
      setAttribute: (_name: string, value: string) => {
        out.usually = value;
      },
    },
  };
  const fixed = new Date(iso).getTime();
  class FixedDate extends Date {
    constructor() {
      super(fixed);
    }
  }
  runInNewContext(nowLineScript(world.rhythm), { document, Date: FixedDate, setInterval: () => 0 });
  return out;
}

const [office, homeDesk, volleyball] = world.rhythm.slots;

test("a Wednesday afternoon: at the desk in the office", () => {
  // 14:10 UTC is 15:10 in Padova in December
  const r = at("2026-12-16T14:10:00Z");
  assert.equal(r.text, `It's Wednesday, 15:10 in Padova. ${office.line}`);
  assert.equal(r.usually, "desk");
});

test("a Tuesday morning: at the desk at home", () => {
  const r = at("2026-12-15T09:00:00Z");
  assert.equal(r.text, `It's Tuesday, 10:00 in Padova. ${homeDesk.line}`);
  assert.equal(r.usually, "desk");
});

test("a Monday evening: at volleyball", () => {
  const r = at("2026-12-14T20:30:00Z");
  assert.equal(r.text, `It's Monday, 21:30 in Padova. ${volleyball.line}`);
  assert.equal(r.usually, "gym");
});

test("the end of a slot belongs to the next: Monday at 23:00 is home", () => {
  const r = at("2026-12-14T22:00:00Z");
  assert.equal(r.text, `It's Monday, 23:00 in Padova. ${world.rhythm.otherwise.line}`);
  assert.equal(r.usually, "home");
});

test("a Saturday: at home", () => {
  const r = at("2026-12-19T11:00:00Z");
  assert.equal(r.usually, "home");
  assert.match(r.text, /^It's Saturday, 12:00 in Padova\. /);
});

test("summer time: 07:00 UTC on a July Wednesday is 09:00 in Padova, at the office", () => {
  const r = at("2026-07-15T07:00:00Z");
  assert.equal(r.text, `It's Wednesday, 09:00 in Padova. ${office.line}`);
});

test("just after midnight reads 00, not 24", () => {
  const r = at("2026-12-15T23:05:00Z");
  assert.match(r.text, /^It's Wednesday, 00:05 in Padova\. /);
});

test("run again, as when the client router brings the home page back, it fills the line and keeps one clock", () => {
  let clocks = 0;
  let text = "";
  const line = {
    replaceChildren: (...nodes: (string | { textContent: string })[]) => {
      text = nodes.map((n) => (typeof n === "string" ? n : n.textContent)).join("");
    },
  };
  const fixed = Date.parse("2026-12-16T14:10:00Z");
  class FixedDate extends Date {
    constructor() {
      super(fixed);
    }
  }
  const context = {
    document: { getElementById: () => line, createElement: () => ({ textContent: "" }), documentElement: { setAttribute: () => {} } },
    Date: FixedDate,
    setInterval: () => ++clocks,
  };
  runInNewContext(nowLineScript(world.rhythm), context);
  text = "";
  runInNewContext(nowLineScript(world.rhythm), context);
  assert.equal(text, `It's Wednesday, 15:10 in Padova. ${office.line}`);
  assert.equal(clocks, 1);
});
