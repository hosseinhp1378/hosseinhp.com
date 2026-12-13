import { expect, test, type Page } from "@playwright/test";
import { getContent } from "../src/content";

// Sound (DESIGN.md, section 12): off by default, a visible switch, remembered
// on this device; with it on, each place's voice plays on arrival and the
// gym's play makes its sounds. Every sound is synthesized, so the tests count
// the audio nodes the page makes.

const c = getContent();
type Probe = { ready: boolean; settled: number; running: boolean };
type Counted = { made: number };

const ready = (page: Page) => page.waitForFunction(() => (window as unknown as { __world?: Probe }).__world?.ready === true, null, { timeout: 30_000 });
const goTo = async (page: Page, place: "desk" | "gym", at: number) => {
  await page.evaluate((id) => document.getElementById(id)?.scrollIntoView({ block: "start" }), `world-${place}`);
  await page.waitForFunction(
    (i) => {
      const w = (window as unknown as { __world: Probe }).__world;
      return w.settled === i && !w.running;
    },
    at,
    { timeout: 20_000 },
  );
};
const made = (page: Page) => page.evaluate(() => (window as unknown as Counted).made);
const soundSwitch = (page: Page) => page.getByRole("button", { name: c.homeUi.sound, exact: true });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as Counted;
    w.made = 0;
    for (const m of ["createOscillator", "createBufferSource"] as const) {
      const make = AudioContext.prototype[m] as (...a: unknown[]) => AudioNode;
      (AudioContext.prototype as unknown as Record<string, unknown>)[m] = function (this: AudioContext, ...a: unknown[]) {
        w.made++;
        return make.apply(this, a);
      };
    }
  });
});

test("sound is off by default, and its switch turns it on and remembers it", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await expect(soundSwitch(page)).toHaveAttribute("aria-pressed", "false");
  await goTo(page, "desk", 1);
  // off: arriving makes no sound
  expect(await made(page)).toBe(0);
  await soundSwitch(page).click();
  await expect(soundSwitch(page)).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => localStorage.getItem("sound"))).toBe("1");
  await page.reload();
  await ready(page);
  await expect(soundSwitch(page)).toHaveAttribute("aria-pressed", "true");
  // remembered, but nothing plays before the visitor's first tap or key
  expect(await made(page)).toBe(0);
});

test("with sound on, a place's voice plays on arrival, and a serve makes the play's sounds", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await soundSwitch(page).click();
  await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains("sound"))).toBe(true);
  const before = await made(page);
  await goTo(page, "desk", 1);
  // the desk's voice: a hum under 16 key clicks
  await expect.poll(() => made(page)).toBeGreaterThanOrEqual(before + 17);
  const atDesk = await made(page);
  await goTo(page, "gym", 2);
  await expect.poll(() => made(page)).toBeGreaterThan(atDesk);
  await page.waitForTimeout(400);
  const atGym = await made(page);
  await page.getByRole("button", { name: c.world.play.serve }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#outcome")).not.toBeEmpty({ timeout: 20_000 });
  // the serve's thump and click, at least
  expect(await made(page)).toBeGreaterThanOrEqual(atGym + 2);
});

test("Lite mode hides the sound switch, since the sounds belong to the world", async ({ page }) => {
  await page.goto("/");
  await expect(soundSwitch(page)).toBeVisible();
  await page.getByRole("button", { name: c.homeUi.liteMode }).click();
  await expect(soundSwitch(page)).toBeHidden();
});

test("without Web Audio, the switch says sound isn't available", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    delete w.AudioContext;
    delete w.webkitAudioContext;
  });
  await page.goto("/");
  await expect(page.getByText(c.homeUi.soundUnavailable)).toBeVisible();
  await expect(soundSwitch(page)).toHaveCount(0);
});
