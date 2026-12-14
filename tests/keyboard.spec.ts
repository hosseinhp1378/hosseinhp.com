import { expect, test } from "@playwright/test";
import { getContent } from "../src/content";

const c = getContent();
const escape = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// CONSTRAINTS.md "Keyboard": the whole site works by keyboard alone, with a
// visible focus indicator on every focusable element.

test("the skip link comes first and lands on its target", async ({ page }) => {
  for (const [path, target] of [
    ["/", "facts"],
    ["/work/photo-shark", "case-content"],
    ["/cv", "cv"],
  ]) {
    await page.goto(path);
    await page.keyboard.press("Tab");
    const skip = page.locator(":focus");
    await expect(skip).toHaveClass(/skip-link/);
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => location.hash)).toBe(`#${target}`);
  }
});

test("every tab stop on the home page shows a focus indicator", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: getContent().skimBar.copyLabel })).toBeEnabled();
  const seen = new Set<number>();
  const labels: string[] = [];
  const missing: string[] = [];
  for (let i = 0; i < 300; i++) {
    await page.keyboard.press("Tab");
    const stop = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      // Identity, not markup: two controls can share their opening HTML.
      const w = window as unknown as { walk?: WeakMap<Element, number>; walkCount?: number };
      w.walk ??= new WeakMap();
      if (!w.walk.has(el)) w.walk.set(el, (w.walkCount = (w.walkCount ?? 0) + 1));
      const s = getComputedStyle(el);
      const outline = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2;
      // A ring only counts if no clipping ancestor cuts it off.
      const pad = parseFloat(s.outlineWidth) + Math.max(0, parseFloat(s.outlineOffset) || 0);
      const r = el.getBoundingClientRect();
      let clipped = false;
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const st = getComputedStyle(a);
        if (st.overflowX === "visible" && st.overflowY === "visible") continue;
        const ar = a.getBoundingClientRect();
        if (r.left - pad < ar.left || r.right + pad > ar.right || r.top - pad < ar.top || r.bottom + pad > ar.bottom) {
          clipped = true;
          break;
        }
      }
      // Only an outline counts: buttons carry a box-shadow for their thickness anyway.
      const ring = outline && !clipped;
      const label = `${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 40)}"`;
      return { id: w.walk.get(el)!, label, ring };
    });
    if (!stop || seen.has(stop.id)) break;
    seen.add(stop.id);
    labels.push(stop.label);
    if (!stop.ring) missing.push(stop.label);
  }
  // The walk runs from the skip link through the skim bar to the footer.
  const wants = [`a "${c.skimBar.skipLink}`, `button "${c.skimBar.copyLabel}`, `a "${c.homeUi.footerColophon}`];
  for (const want of wants.map((w) => new RegExp(`^${escape(w)}`))) {
    expect(labels.some((l) => want.test(l)), `${want} reached by Tab`).toBe(true);
  }
  expect(missing).toEqual([]);
});
