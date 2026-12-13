import { expect, test } from "@playwright/test";
import { getContent } from "../src/content";
import { pageFrame } from "../src/content/en/pages";

const c = getContent();

// The pages around the world: the theme switch, and moving between the home
// page and the other pages without leaving the world broken or running.

test("the theme switch sets the scheme, remembers it, and Auto forgets it", async ({ page }) => {
  await page.goto("/colophon");
  const html = page.locator("html");
  const dark = page.getByRole("button", { name: c.homeUi.themeDark, exact: true });
  await expect(dark).toBeEnabled();
  await dark.click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(dark).toHaveAttribute("aria-pressed", "true");
  // the dark ground, from the tokens
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(15, 21, 34)");

  // remembered, and set before the first paint on the next page
  await page.goto("/now");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: c.homeUi.themeDark, exact: true })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: c.homeUi.themeAuto, exact: true }).click();
  await expect(html).not.toHaveAttribute("data-theme", /.+/);
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBeNull();
});

test("a Light choice wins over a dark device", async ({ browser }) => {
  const ctx = await browser.newContext({ colorScheme: "dark", viewport: { width: 360, height: 800 } });
  const page = await ctx.newPage();
  await page.goto("/cv");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(15, 21, 34)");
  await page.getByRole("button", { name: c.homeUi.themeLight, exact: true }).click();
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(229, 233, 227)");
  await ctx.close();
});

test("the client router into the home page starts the world", async ({ page }) => {
  await page.goto("/colophon");
  await page.evaluate(() => ((window as unknown as { stayed: boolean }).stayed = true));
  await page.locator("main").getByRole("link", { name: pageFrame.backHome, exact: true }).click();
  await page.waitForURL((u) => u.pathname === "/");
  // the same document, so the client router took it there
  expect(await page.evaluate(() => (window as unknown as { stayed?: boolean }).stayed)).toBe(true);
  await expect(page.locator("html")).toHaveClass(/\bworld-on\b/);
  await expect(page.locator("#world")).toBeVisible();
  await page.waitForFunction(() => (window as unknown as { __world?: { frames: number } }).__world?.frames, null, { timeout: 15_000 });
});

test("the client router into the home page fills the now line", async ({ page }) => {
  // 14:10 UTC on Wednesday 16 December 2026 is 15:10 in Padova: the office
  await page.clock.setFixedTime(new Date("2026-12-16T14:10:00Z"));
  await page.goto("/cv");
  await page.evaluate(() => ((window as unknown as { stayed: boolean }).stayed = true));
  await page.locator("main").getByRole("link", { name: pageFrame.backHome, exact: true }).click();
  await page.waitForURL((u) => u.pathname === "/");
  expect(await page.evaluate(() => (window as unknown as { stayed?: boolean }).stayed)).toBe(true);
  const office = c.world.rhythm.slots[0];
  await expect(page.locator("#now-line")).toHaveText(`It's Wednesday, 15:10 in Padova. ${office.line}`);
  await expect(page.locator("html")).toHaveAttribute("data-usually", office.place);
});

test("leaving the home page through the client router stops the world", async ({ page }) => {
  await page.goto("/");
  await page.waitForFunction(() => (window as unknown as { __world?: { ready: boolean } }).__world?.ready, null, { timeout: 15_000 });
  await page.evaluate(() => ((window as unknown as { stayed: boolean }).stayed = true));
  const colophon = page.locator("footer").getByRole("link", { name: c.homeUi.footerColophon });
  await colophon.scrollIntoViewIfNeeded();
  await colophon.click();
  await page.waitForURL("**/colophon");
  expect(await page.evaluate(() => (window as unknown as { stayed?: boolean }).stayed)).toBe(true);
  // its debug probe goes with it, and the home page's classes don't stay behind
  await expect.poll(() => page.evaluate(() => "__world" in window)).toBe(false);
  await expect(page.locator("html")).not.toHaveClass(/\bworld-on\b/);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)).toBe("none");
});

test("a case study link on the home page loads a new document", async ({ page }) => {
  // A full navigation keeps the home page in the back/forward cache.
  await page.goto("/");
  await page.evaluate(() => ((window as unknown as { stayed: boolean }).stayed = true));
  const link = page.locator('#facts a[href="/work/photo-shark"]').first();
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await page.waitForURL("**/work/photo-shark");
  expect(await page.evaluate(() => (window as unknown as { stayed?: boolean }).stayed)).toBeUndefined();
});

test("each page's mark puts the orange dot on the place it belongs to", async ({ page }) => {
  for (const [path, at] of [
    ["/work/photo-shark", "1"],
    ["/work/crypto-alerts", "0"],
    ["/cv", "3"],
    ["/now", "0"],
  ] as const) {
    await page.goto(path);
    await expect(page.locator(".bar .mark")).toHaveAttribute("data-at", at);
  }
});
