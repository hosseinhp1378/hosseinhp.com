import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { routes } from "./helpers";

// CONSTRAINTS.md "Accessibility": zero critical or serious axe violations.
// The day, night and Lite modes join this loop when the world brings them.
const TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

async function seriousViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return violations
    .filter((v) => v.impact === "critical" || v.impact === "serious")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

for (const path of [...routes(), "/no-such-page"]) {
  test(`${path} has no serious axe violations`, async ({ page }) => {
    await page.goto(path);
    expect(await seriousViolations(page)).toEqual([]);
  });

  // The dark theme has its own contrast.
  test(`${path} has no serious axe violations in the dark theme`, async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: "dark", viewport: { width: 360, height: 800 } });
    const page = await ctx.newPage();
    await page.goto(path);
    expect(await seriousViolations(page)).toEqual([]);
    await ctx.close();
  });
}
