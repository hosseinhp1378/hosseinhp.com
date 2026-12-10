import { expect, test } from "@playwright/test";
import { getContent } from "../src/content";
import { HASH_ROUTES } from "../src/lib/hash-redirect";
import { routes, squash } from "./helpers";

const c = getContent();

// CONSTRAINTS.md "No-JS render": play never gates content.
test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const path of routes()) {
    test(`${path} renders`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toBeVisible();
      expect(squash(await page.locator("main").innerText()).length).toBeGreaterThan(200);
    });
  }

  test("the home page shows all of its content", async ({ page }) => {
    await page.goto("/");
    const text = squash(await page.locator("body").innerText());
    const expected = [
      c.site.name,
      c.site.headline,
      c.site.location,
      c.skimBar.availability,
      c.site.email,
      c.skimBar.cvLabel,
      c.site.intro,
      ...c.about.paragraphs,
      ...c.world.rhythm.week,
      // Every place's words and cards, in journey order.
      ...c.world.places.flatMap((p) => [p.heading, ...p.paragraphs, ...p.cards.flatMap((k) => [k.heading, ...k.paragraphs])]),
      ...c.caseStudies.flatMap((s) => [s.name, s.kicker]),
      ...c.entries.flatMap((e) => [e.name, e.summary]),
      // How each entry is built: its exploded view as text.
      ...c.entries.flatMap((e) => e.exploded?.layers.map((l) => l.detail) ?? []),
      ...c.experience.map((r) => r.title),
      ...c.certifications.map((x) => x.name),
      // The gym's outcomes, readable without playing.
      ...c.hardProblems.flatMap((h) => [h.problem, h.fix]),
      ...c.lessons.flatMap((l) => [l.problem, l.lesson]),
      ...c.results.map((r) => r.label),
      c.journey.heading,
    ];
    for (const s of expected) expect.soft(text, s).toContain(squash(s));
  });

  for (const study of c.caseStudies) {
    test(`case study ${study.slug} shows all of its content`, async ({ page }) => {
      await page.goto(`/work/${study.slug}`);
      const text = squash(await page.locator("body").innerText());
      const expected = [
        study.name,
        study.tldr.problem,
        study.tldr.role,
        study.tldr.outcome,
        ...[study.dig, study.set, study.spike].flatMap((p) => p.paragraphs),
        // What I'd do differently shows once the owner has confirmed it.
        ...(study.hindsight.proposed ? [] : study.hindsight.paragraphs),
        ...study.exploded.layers.flatMap((l) => [l.name, l.detail]),
        ...study.stack,
      ];
      for (const s of expected) expect.soft(text, s).toContain(squash(s));
      // Unconfirmed reflections never reach the page.
      if (study.hindsight.proposed) {
        for (const p of study.hindsight.paragraphs) expect.soft(text, `proposed: ${p}`).not.toContain(squash(p));
      }
      for (const shot of study.screens?.items ?? []) {
        await expect(page.getByRole("img", { name: shot.alt })).toBeAttached();
      }
    });
  }
});

// CONSTRAINTS.md "404": a real status, not a soft 404, and a plan that links
// every page, as its copy says.
test("unknown paths return 404 with a plan of every page", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toBeVisible();
  const plan = page.getByRole("navigation", { name: "Site plan" });
  for (const path of routes()) {
    const link = plan.locator(`a[href="${path}"]`);
    await expect.soft(link, path).toHaveCount(1);
    expect.soft(squash(await link.innerText()), `${path} has a name`).not.toBe("");
  }
});

// The old site's hash URLs land on the matching page or section.
test("every old hash URL has a target", async ({ page }) => {
  await page.goto("/");
  for (const target of Object.values(HASH_ROUTES)) {
    if (target.startsWith("#")) await expect.soft(page.locator(target), target).toHaveCount(1);
  }
  await page.goto("/#/projects/p1");
  await expect(page).toHaveURL(/\/work\/photo-shark$/);
  await page.goto("/#/projects/p2");
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#inventory-genius");
});

// CONSTRAINTS.md "Phone-first": no horizontal scroll, screenshots for review.
for (const width of [360, 768, 1440]) {
  test(`no horizontal scroll at ${width} px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of routes()) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect.soft(overflow, `${path} at ${width} px`).toBeLessThanOrEqual(0);
      const name = path === "/" ? "home" : path.slice(1).replace(/\//g, "-");
      await page.screenshot({ path: info.outputPath(`${name}-${width}.png`), fullPage: true });
    }
  });
}
