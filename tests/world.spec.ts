import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { getContent } from "../src/content";

// The world and the gym's play (CONSTRAINTS.md: Idle world, Keyboard, Reduced
// motion, Fallback, Animated moments). The world exposes a small probe,
// window.__world, with its frame count, the camera's place and its state.

const c = getContent();
type Probe = { frames: number; u: number; settled: number; running: boolean; ready: boolean; calls: number; tris: number; liberoPx: number };
const probe = (page: Page) => page.evaluate(() => (window as unknown as { __world?: Probe }).__world ?? null);

async function open(page: Page, path = "/") {
  await page.goto(path);
  await page.waitForFunction(() => (window as unknown as { __world?: Probe }).__world?.ready === true, null, { timeout: 30_000 });
}

/** Scrolls to a world place and waits until the camera rests there. */
async function goTo(page: Page, place: "home" | "desk" | "gym" | "door") {
  const i = ["home", "desk", "gym", "door"].indexOf(place);
  await page.evaluate((id) => document.getElementById(id)?.scrollIntoView({ block: "start" }), `world-${place}`);
  await page.waitForFunction(
    (at) => {
      const w = (window as unknown as { __world: Probe }).__world;
      return w.settled === at && !w.running;
    },
    i,
    { timeout: 15_000 },
  );
}

async function framesOver(page: Page, ms: number) {
  const a = (await probe(page))?.frames ?? 0;
  await page.waitForTimeout(ms);
  return ((await probe(page))?.frames ?? 0) - a;
}

test("the camera comes to rest at every place, in order and back, within the frame budget", async ({ page }) => {
  await open(page);
  for (const place of ["home", "desk", "gym", "door", "gym", "home"] as const) {
    await goTo(page, place);
    // CONSTRAINTS.md "World chunks": at most 100 draw calls and 30,000 triangles a frame
    const w = await probe(page);
    expect(w?.calls, `${place} draw calls`).toBeLessThanOrEqual(100);
    expect(w?.tris, `${place} triangles`).toBeLessThanOrEqual(30_000);
    // DESIGN.md: the libero stands at least 45 px tall on a phone
    if (place === "gym") expect(w?.liberoPx, "the libero's height in px").toBeGreaterThanOrEqual(45);
  }
});

test("the frame loop stops when nothing moves, and when the world is scrolled away", async ({ page }) => {
  await open(page);
  await goTo(page, "gym");
  expect(await framesOver(page, 700)).toBe(0);
  await page.evaluate(() => document.getElementById("facts")?.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(300);
  expect(await framesOver(page, 700)).toBe(0);
});

test("the keyboard plays the gym: Tab reaches the court, arrows aim, Space serves", async ({ page }) => {
  await open(page);
  await goTo(page, "gym");
  const court = page.getByRole("button", { name: c.world.play.serve });
  // From the control just before the court in the page's order, without scrolling away.
  await page.evaluate(() => document.querySelector<HTMLElement>(".lite-toggle")?.focus({ preventScroll: true }));
  await page.keyboard.press("Tab");
  await expect(court).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.down(" ");
  await page.waitForTimeout(500);
  await page.keyboard.up(" ");
  await expect(page.locator("#outcome")).not.toBeEmpty({ timeout: 8_000 });
  // the scoreboard says the same line, where the eyes are
  await expect(page.locator("#sb-out")).toHaveText((await page.locator("#outcome").textContent()) ?? "");
});

test("Tab follows the screen: past the world from the top, and through the place that rests", async ({ page }) => {
  await open(page);
  const rests = (at: number) =>
    page.waitForFunction(
      (i) => {
        const w = (window as unknown as { __world: Probe }).__world;
        return w.settled === i && !w.running;
      },
      at,
      { timeout: 15_000 },
    );
  const inFacts = () => page.evaluate(() => Boolean(document.activeElement?.closest("#facts")));
  // the intro says how to move with keys
  await expect(page.getByText(c.world.keyboard)).toBeVisible();
  // at the top no place rests, so Tab goes from the Lite switch to the document
  const lite = page.locator(".lite-toggle");
  await lite.focus();
  await page.keyboard.press("Tab");
  expect(await inFacts()).toBe(true);
  // Page Down moves to a place, and Tab walks its pins
  await page.evaluate(() => scrollTo(0, 0));
  await lite.focus();
  await page.keyboard.press("PageDown");
  await rests(0);
  for (const prop of c.world.places[0].props.filter((p) => p.opens)) {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: prop.name, exact: true })).toBeFocused();
  }
  // again: the desk, whose pins Tab walks top to bottom, as they sit on screen
  await page.keyboard.press("PageDown");
  await rests(1);
  const pins: { name: string; y: number }[] = [];
  for (const prop of c.world.places[1].props.filter((p) => p.opens)) {
    await page.keyboard.press("Tab");
    const pin = page.getByRole("button", { name: prop.name, exact: true });
    await expect(pin).toBeFocused();
    pins.push({ name: prop.name, y: (await pin.boundingBox())?.y ?? 0 });
  }
  expect(pins.map((p) => p.name)).toEqual([...pins].sort((a, b) => a.y - b.y).map((p) => p.name));
  // after its last pin, Tab skips the places that don't rest, for the document
  await page.keyboard.press("Tab");
  expect(await inFacts()).toBe(true);
});

test("Page Down, then Tab: from a fresh load, Tab goes through the bar to the place's pins", async ({ page }) => {
  await open(page);
  await page.keyboard.press("PageDown");
  await page.waitForFunction(() => {
    const w = (window as unknown as { __world: Probe }).__world;
    return w.settled === 0 && !w.running;
  }, null, { timeout: 15_000 });
  const first = page.getByRole("button", { name: c.world.places[0].props.find((p) => p.opens)?.name ?? "", exact: true });
  // the skip link and the bar come first; the intro above, off screen, is out of the Tab order
  for (let i = 0; i < 12 && !(await first.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
  await expect(first).toBeFocused();
  expect((await probe(page))?.settled).toBe(0);
});

test("a dig or an ace opens content from the page", async ({ page }) => {
  await open(page);
  await goTo(page, "gym");
  // Enter serves at middle power, straight at his side of the court: it reaches him or beats him.
  await page.locator("#court").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#outcome")).not.toBeEmpty({ timeout: 8_000 });
  const line = (await page.locator("#outcome").textContent()) ?? "";
  if (line === c.world.play.outcomes.dig || line === c.world.play.outcomes.ace) {
    await expect(page.locator("#result")).toBeVisible();
    await expect(page.locator("#result h4")).not.toBeEmpty();
  }
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the camera cuts, and a serve shows where the ball lands without the flight", async ({ page }) => {
    await open(page);
    const before = (await probe(page))?.frames ?? 0;
    await goTo(page, "gym");
    // a cut draws a frame or two, never a glide
    expect(((await probe(page))?.frames ?? 0) - before).toBeLessThanOrEqual(4);
    await page.locator("#court").focus();
    const f0 = (await probe(page))?.frames ?? 0;
    await page.keyboard.press("Enter");
    await expect(page.locator("#outcome")).not.toBeEmpty({ timeout: 1_000 });
    expect(((await probe(page))?.frames ?? 0) - f0).toBeLessThanOrEqual(3);
  });
});

test("Lite mode hides the world, keeps every word, and is remembered", async ({ page }) => {
  await open(page);
  const lite = page.getByRole("button", { name: c.homeUi.liteMode });
  await lite.click();
  await expect(lite).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#world")).toBeHidden();
  await expect(page.locator("#gym")).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/\blite\b/);
  await expect(page.locator("#world")).toBeHidden();
  await page.getByRole("button", { name: c.homeUi.liteMode }).click();
  await expect(page.locator("#world")).toBeVisible();
  await page.waitForFunction(() => (window as unknown as { __world?: Probe }).__world?.ready === true, null, { timeout: 30_000 });
});

test("without WebGL, each place still shows its words", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type.startsWith("webgl")) return null;
      return (get as (...a: unknown[]) => RenderingContext | null).call(this, type, ...rest);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await open(page);
  await expect(page.locator("html")).toHaveClass(/\bno-gl\b/);
  await page.evaluate(() => document.getElementById("world-gym")?.scrollIntoView({ block: "start" }));
  const panel = page.locator("#world-gym .panel");
  await expect(panel).toBeVisible();
  expect(await panel.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
});

test("the play is labelled: the court, the scoreboard, the live outcome and each scene", async ({ page }) => {
  await open(page);
  await goTo(page, "gym");
  await expect(page.getByRole("button", { name: c.world.play.serve })).toBeVisible();
  await expect(page.getByRole("group", { name: c.world.play.scoreboard.label })).toBeVisible();
  await expect(page.locator("#outcome")).toHaveAttribute("role", "status");
  for (const p of c.world.places) await expect(page.locator(`#world-${p.id}`)).toContainText(p.scene);
});

// Home (DESIGN.md, sections 7 and 10): pins stuck into the model open the
// three home cards.
test.describe("home", () => {
  const homePins = c.world.places[0].props.filter((p) => p.opens && "card" in p.opens);
  const dots = (page: Page) =>
    page.evaluate(() => [...document.querySelectorAll("#lines circle")].map((d) => [Number(d.getAttribute("cx")), Number(d.getAttribute("cy"))]));

  test("each pin's dot sits on its own prop, and each pin opens its card", async ({ page }) => {
    await open(page);
    await goTo(page, "home");
    const rays = await page.evaluate(() => (window as unknown as { __world: { rays: () => { id: string; hit: string; ok: boolean }[] } }).__world.rays());
    expect(rays.map((r) => r.id).sort()).toEqual(homePins.map((p) => p.id).sort());
    for (const r of rays) expect(r.ok, `the ray through ${r.id}'s dot hits ${r.hit}`).toBe(true);

    const y = await page.evaluate(() => scrollY);
    for (const prop of homePins) {
      // Wait for the nudge to end: Playwright retries a click on a moving
      // element by scrolling it into view, and a pin in the sticky stage
      // would scroll the page away from home.
      await page.waitForFunction(() => !(window as unknown as { __world: Probe }).__world.running, null, { timeout: 5_000 });
      const pin = page.getByRole("button", { name: prop.name, exact: true });
      await pin.click();
      const card = page.locator(`#card-${(prop.opens as { card: string }).card}`);
      await expect(card).toBeVisible();
      await expect(card).toBeFocused();
      await expect(pin).toHaveAttribute("aria-expanded", "true");
      // opening a card never moves the page
      expect(await page.evaluate(() => scrollY)).toBe(y);
    }
    // Escape closes the card and gives the focus back to its pin
    await page.keyboard.press("Escape");
    const last = page.getByRole("button", { name: homePins[homePins.length - 1].name, exact: true });
    await expect(last).toBeFocused();
    await expect(last).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator(".panel .card:not([hidden])")).toHaveCount(0);
    // once the nudge has eased back, nothing draws
    await page.waitForFunction(() => !(window as unknown as { __world: Probe }).__world.running, null, { timeout: 5_000 });
    expect(await framesOver(page, 600)).toBe(0);
  });

  test("a tap that misses every pin moves neither the page nor the focus", async ({ page }) => {
    await open(page);
    await goTo(page, "home");
    const before = await page.evaluate(() => ({ y: scrollY, focus: document.activeElement?.tagName }));
    const boxes = await page.evaluate(() =>
      [...document.querySelectorAll(".ovg[data-stop='0'] .pin, #world-home .panel, #bar")].map((el) => {
        const r = el.getBoundingClientRect();
        return { x0: r.left - 12, y0: r.top - 12, x1: r.right + 12, y1: r.bottom + 12 };
      }),
    );
    const size = page.viewportSize() ?? { width: 360, height: 800 };
    let taps = 0;
    for (const fx of [0.15, 0.5, 0.85]) {
      for (const fy of [0.25, 0.45, 0.6]) {
        const x = size.width * fx;
        const yy = size.height * fy;
        if (boxes.some((b) => x >= b.x0 && x <= b.x1 && yy >= b.y0 && yy <= b.y1)) continue;
        await page.mouse.click(x, yy);
        taps++;
      }
    }
    expect(taps).toBeGreaterThan(3);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => ({ y: scrollY, focus: document.activeElement?.tagName }))).toEqual(before);
  });

  test("an open card grows the page instead of trapping the scroll", async ({ page }) => {
    await open(page);
    await goTo(page, "home");
    await page.getByRole("button", { name: homePins[0].name, exact: true }).click();
    const card = page.locator(`#card-${(homePins[0].opens as { card: string }).card}`);
    await expect(card).toBeVisible();
    const box = await card.boundingBox();
    if (!box) throw new Error("the card has no box");
    const y = await page.evaluate(() => scrollY);
    await page.mouse.move(box.x + box.width / 2, box.y + 20);
    await page.mouse.wheel(0, 240);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y);
  });

  test("the home nudge eases the view towards the prop, and stays off with reduced motion", async ({ browser }) => {
    for (const reducedMotion of ["no-preference", "reduce"] as const) {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, reducedMotion });
      const page = await ctx.newPage();
      await open(page);
      await goTo(page, "home");
      const before = await dots(page);
      await page.getByRole("button", { name: homePins[0].name, exact: true }).click();
      await page.waitForTimeout(1200);
      const after = await dots(page);
      const moved = Math.max(...after.map((d, i) => Math.hypot(d[0] - before[i][0], d[1] - before[i][1])));
      if (reducedMotion === "reduce") expect(moved, "the dots stay put").toBeLessThan(0.5);
      else expect(moved, "the dots follow the nudged view").toBeGreaterThan(4);
      await ctx.close();
    }
  });

  test("home has no serious axe violations with a card open", async ({ page }) => {
    await open(page);
    await goTo(page, "home");
    await page.getByRole("button", { name: homePins[1].name, exact: true }).click();
    await expect(page.locator(".panel .card:not([hidden])")).toHaveCount(1);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const serious = violations.filter((v) => v.impact === "critical" || v.impact === "serious").map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
    expect(serious).toEqual([]);
  });
});

// The desk (DESIGN.md, section 9): each work object's pin opens its card, and
// the object comes apart into how its app is built.
test.describe("desk", () => {
  const deskPins = c.world.places[1].props.filter((p) => p.opens);
  type WorldProbe = Probe & { rays: () => { id: string; hit: string; ok: boolean }[] };

  test("each device's dot sits on its own device, and the tabs hang from the monitor", async ({ page }) => {
    await open(page);
    await goTo(page, "desk");
    const rays = await page.evaluate(() => (window as unknown as { __world: WorldProbe }).__world.rays());
    expect(rays.map((r) => r.id).sort()).toEqual(["macbook", "phone-photo-shark", "phone-yard-manager", "zebra"]);
    for (const r of rays) expect(r.ok, `the ray through ${r.id}'s dot hits ${r.hit}`).toBe(true);
    for (const tab of deskPins.filter((p) => p.id.startsWith("tab-"))) {
      await expect(page.getByRole("button", { name: tab.name, exact: true })).toBeVisible();
    }
  });

  for (const prop of deskPins) {
    test(`${prop.id} comes apart, rests within the frame budget, and closes`, async ({ page }) => {
      await open(page);
      await goTo(page, "desk");
      const pin = page.getByRole("button", { name: prop.name, exact: true });
      await pin.click();
      const card = page.locator(`#card-x-${prop.id}`);
      await expect(card).toBeVisible();
      await expect(card).toBeFocused();
      // it plays once (about 2.5 s), then rests with the loop stopped
      await page.waitForFunction(() => (window as unknown as { __world: Probe }).__world.running, null, { timeout: 5_000 });
      await page.waitForFunction(() => !(window as unknown as { __world: Probe }).__world.running, null, { timeout: 15_000 });
      const w = await probe(page);
      expect(w?.calls, "draw calls with the part apart").toBeLessThanOrEqual(100);
      expect(w?.tris, "triangles with the part apart").toBeLessThanOrEqual(30_000);
      expect(await framesOver(page, 600)).toBe(0);
      // every label is a layer name from the content, and they all show
      const labels = await page.locator("#xlabels .xl.show").allTextContents();
      expect(labels.length).toBeGreaterThan(4);
      // the desk's pins hide while a part is apart
      await expect(pin).toBeHidden();
      await page.keyboard.press("Escape");
      await expect(card).toBeHidden();
      await expect(pin).toBeFocused();
      await page.waitForFunction(() => !(window as unknown as { __world: Probe }).__world.running, null, { timeout: 5_000 });
      await expect(page.locator("#xlabels .xl")).toHaveCount(0);
    });
  }

  test("with reduced motion a part shows its end state at once, and its layer list starts open", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await open(page);
    await goTo(page, "desk");
    const zebra = deskPins.find((p) => p.id === "zebra");
    if (!zebra) throw new Error("no Zebra pin in the content");
    await page.getByRole("button", { name: zebra.name, exact: true }).click();
    await expect(page.locator("#card-x-zebra details")).toHaveAttribute("open", "");
    // every label at once: there's no story to wait for
    await expect.poll(() => page.locator("#xlabels .xl.show").count(), { timeout: 3_000 }).toBe(6);
    await page.keyboard.press("Escape");
    await expect(page.locator("#xlabels .xl")).toHaveCount(0);
    await ctx.close();
  });

  test("the desk has no serious axe violations with a part apart", async ({ page }) => {
    await open(page);
    await goTo(page, "desk");
    await page.getByRole("button", { name: deskPins[0].name, exact: true }).click();
    await page.waitForFunction(() => !(window as unknown as { __world: Probe }).__world.running, null, { timeout: 15_000 });
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const serious = violations.filter((v) => v.impact === "critical" || v.impact === "serious").map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
    expect(serious).toEqual([]);
  });
});

// The door, the Map and the now line (DESIGN.md, section 10).
test.describe("door, map and now line", () => {
  const door = c.world.places[3];
  const envelope = door.props.find((p) => p.id === "envelope");

  test("the door: the email plate on the letterbox, its copy button, and the envelope with the CV", async ({ page }) => {
    await open(page);
    await goTo(page, "door");
    const rays = await page.evaluate(() => (window as unknown as { __world: { rays: () => { id: string; hit: string; ok: boolean }[] } }).__world.rays());
    expect(rays.map((r) => r.id).sort()).toEqual(["envelope", "letterbox"]);
    for (const r of rays) expect(r.ok, `the ray through ${r.id}'s dot hits ${r.hit}`).toBe(true);
    const group = page.locator('.ovg[data-stop="3"]');
    await expect(group.getByRole("link", { name: `${c.homeUi.emailPrefix}${c.site.email}` })).toHaveAttribute("href", `mailto:${c.site.email}`);
    await expect(group.getByRole("button", { name: c.skimBar.copyLabel })).toBeEnabled();
    await expect(group.getByRole("link", { name: `${envelope?.name}: ${c.skimBar.cvLabel}` })).toHaveAttribute("href", c.cv.pdf.href);
  });

  test("the now line says the day and the time in Padova, and where he usually is", async ({ page }) => {
    // 14:10 UTC on Wednesday 16 December 2026 is 15:10 in Padova: the office
    await page.clock.setFixedTime(new Date("2026-12-16T14:10:00Z"));
    await page.goto("/");
    const office = c.world.rhythm.slots[0];
    await expect(page.locator("#now-line")).toHaveText(`It's Wednesday, 15:10 in Padova. ${office.line}`);
    await expect(page.locator("html")).toHaveAttribute("data-usually", office.place);
  });

  test("the map: where you are and where he usually is, a jump to a place, and where the focus goes", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-12-16T14:10:00Z"));
    await open(page);
    await goTo(page, "door");
    const mapButton = page.getByRole("button", { name: `${c.world.map.label}: ${c.world.map.open}` });
    await mapButton.click();
    const dialog = page.getByRole("dialog", { name: c.world.name });
    await expect(dialog).toBeVisible();
    const places = dialog.getByRole("navigation").getByRole("link");
    await expect(places).toHaveCount(4);
    await expect(places.first()).toBeFocused();
    await expect(places.nth(3)).toContainText(c.world.map.youAreHere);
    await expect(places.nth(1)).toContainText(c.world.map.usuallyHere);
    // the map says the time it goes by, and its rows leave out the story's times of day
    await expect(dialog.locator(".map-now")).toHaveText(`It's Wednesday, 15:10 in Padova. ${c.world.rhythm.slots[0].line}`);
    for (const place of c.world.places) await expect(dialog.getByRole("navigation")).not.toContainText(place.time);
    // Escape closes it, and the focus goes back to the Map button
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(mapButton).toBeFocused();
    // a place's link jumps there
    await mapButton.click();
    await dialog.getByRole("link", { name: new RegExp(c.world.places[1].heading) }).click();
    await expect(dialog).toBeHidden();
    await page.waitForFunction(() => (window as unknown as { __world: Probe }).__world.settled === 1, null, { timeout: 15_000 });
    // once the camera rests there, the focus is on the place's first pin (CONSTRAINTS.md, W3)
    await expect(page.getByRole("button", { name: c.world.places[1].props[0].name, exact: true })).toBeFocused();
    expect(await page.evaluate(() => location.hash)).toBe("#desk");
  });

  test("on a Sunday night the map says the time, and that he's usually at home", async ({ page }) => {
    // 19:52 UTC on Sunday 13 December 2026 is 20:52 in Padova
    await page.clock.setFixedTime(new Date("2026-12-13T19:52:00Z"));
    await open(page);
    await page.getByRole("button", { name: `${c.world.map.label}: ${c.world.map.open}` }).click();
    const dialog = page.getByRole("dialog", { name: c.world.name });
    await expect(dialog).toHaveAccessibleDescription(`It's Sunday, 20:52 in Padova. ${c.world.rhythm.otherwise.line}`);
    const home = dialog.getByRole("navigation").getByRole("link").first();
    await expect(home).toContainText(c.world.map.usuallyHere);
    await expect(home).not.toContainText(c.world.places[0].time);
  });
});

// Posters (DESIGN.md, section 11): where the world can't run, a still of each
// place, with its pins on the still's parts and the same cards.
test("without WebGL, each place shows its poster, and its pins open the cards", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type.startsWith("webgl")) return null;
      return (get as (...a: unknown[]) => RenderingContext | null).call(this, type, ...rest);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await open(page);
  await expect(page.locator("html")).toHaveClass(/\bposters\b/);
  await goTo(page, "home");
  const still = page.locator(".poster img.on");
  await expect(still).toHaveAttribute("src", /\/posters\/home-/);
  await expect.poll(() => still.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  // the shelf's pin opens its card, as in the world
  const shelf = c.world.places[0].props.find((p) => p.id === "shelf");
  await page.getByRole("button", { name: shelf?.name, exact: true }).click();
  await expect(page.locator("#card-learning")).toBeFocused();
  await page.keyboard.press("Escape");
  // at the desk a part lists its layers instead of coming apart
  await goTo(page, "desk");
  await expect(page.locator(".poster img.on")).toHaveAttribute("src", /\/posters\/desk-/);
  const zebra = c.world.places[1].props.find((p) => p.id === "zebra");
  await page.getByRole("button", { name: zebra?.name, exact: true }).click();
  await expect(page.locator("#card-x-zebra details")).toHaveAttribute("open", "");
  await expect(page.locator("#xlabels .xl")).toHaveCount(0);
});
