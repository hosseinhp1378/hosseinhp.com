import { expect, test } from "@playwright/test";
import { getContent } from "../src/content";

// CONSTRAINTS.md "INP": ≤ 100 ms at 4x CPU slowdown, read from the Event
// Timing API, measured alone (the "inp" project runs after the rest). Until
// the world lands, the interactions are the copy button and a page link.
test("interactions stay under 100 ms at 4x CPU", async ({ page, context }) => {
  const c = getContent();
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const copy = page.getByRole("button", { name: c.skimBar.copyLabel });
  await expect(copy).toBeEnabled();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.evaluate(() => {
    const w = window as unknown as { inp: { name: string; duration: number; target: string }[] };
    w.inp = [];
    // interactionId and durationThreshold postdate this TypeScript's DOM types.
    type EventEntry = PerformanceEntry & { interactionId?: number };
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as EventEntry[]) {
        if (!e.interactionId) continue;
        const el = (e as EventEntry & { target?: Element | null }).target;
        const target = el ? `${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 24)}"` : "?";
        w.inp.push({ name: e.name, duration: e.duration, target });
      }
    }).observe({ type: "event", buffered: true, durationThreshold: 16 } as PerformanceObserverInit);
  });

  await copy.click();
  await expect(page.getByRole("button", { name: c.skimBar.copiedLabel })).toBeVisible();
  // A client-side navigation keeps the document, and with it the observer.
  const study = c.caseStudies[0];
  // Chrome puts a space before the visually hidden ": <name>" suffix, so the
  // pattern allows whitespace there.
  const escape = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const read = new RegExp(`^${escape(c.caseStudyUi.readCaseStudy)}\\s*: ${escape(study.name)}$`);
  await page.getByRole("link", { name: read }).click();
  await expect(page.locator("h1")).toHaveText(study.name);
  await page.waitForTimeout(500);

  const events = await page.evaluate(
    () => (window as unknown as { inp: { name: string; duration: number; target: string }[] }).inp,
  );
  // Interactions under the 16 ms reporting threshold leave no entry, so an
  // empty list means every interaction was faster than that.
  const worst = Math.max(0, ...events.map((e) => e.duration));
  for (const e of events) console.log(`  ${String(e.duration).padStart(4)} ms  ${e.name}  ${e.target}`);
  console.log(`INP (worst interaction) at 4x CPU: ${worst} ms`);
  expect(worst).toBeLessThanOrEqual(100);
});
