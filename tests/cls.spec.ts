import { expect, test } from "@playwright/test";
import { routes } from "./helpers";

// CONSTRAINTS.md "CLS" under applied throttling. Lighthouse simulates the
// network, so in its trace the fonts arrive before first paint and a font-swap
// shift never shows. This loads each page as a first visit on a phone, over a
// slow-4G link at 4x CPU, and measures CLS the way Chrome reports it.
test.describe.configure({ mode: "serial" });

type Shift = { t: number; v: number };

/** Chrome's CLS: the largest session window (gaps under 1 s, at most 5 s long). */
function sessionCls(shifts: Shift[]) {
  let max = 0;
  let current = 0;
  let start = 0;
  let previous = 0;
  for (const s of shifts) {
    if (s.t - previous > 1000 || s.t - start > 5000) {
      current = 0;
      start = s.t;
    }
    current += s.v;
    previous = s.t;
    max = Math.max(max, current);
  }
  return max;
}

for (const width of [360, 412]) {
  for (const path of routes()) {
    test(`${path} at ${width} px`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height: 800 },
        deviceScaleFactor: 1.75,
        isMobile: true,
        hasTouch: true,
      });
      await context.addInitScript(() => {
        const w = window as unknown as { shifts: Shift[] };
        w.shifts = [];
        new PerformanceObserver((list) => {
          for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
            if (!e.hadRecentInput) w.shifts.push({ t: e.startTime, v: e.value });
          }
        }).observe({ type: "layout-shift", buffered: true });
      });
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 150,
        downloadThroughput: (1.6 * 1024 * 1024) / 8,
        uploadThroughput: (750 * 1024) / 8,
      });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await page.goto(path, { waitUntil: "load" });
      await page.waitForTimeout(3500);
      const shifts = await page.evaluate(() => (window as unknown as { shifts: Shift[] }).shifts);
      await context.close();
      expect(sessionCls(shifts)).toBeLessThanOrEqual(0.05);
    });
  }
}
