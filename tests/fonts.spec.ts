import { expect, test } from "@playwright/test";

// CONSTRAINTS.md "Fonts": the web fonts are subset (scripts/subset-fonts.py),
// preloaded, and use font-display: optional, so a late font never shifts the page.
test("every web font face is preloaded and uses font-display: optional", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  // next/font adds a "<name> Fallback" face per font: a size-adjusted local()
  // system font that never downloads, so its font-display doesn't matter.
  const faces = await page.evaluate(() =>
    [...document.fonts].filter((f) => !/ Fallback$/.test(f.family)).map((f) => ({ family: f.family, display: f.display })),
  );
  expect(faces.length).toBeGreaterThan(0);
  for (const f of faces) expect(f.display, f.family).toBe("optional");
  await expect(page.locator('link[rel="preload"][as="font"]')).toHaveCount(2);
});
