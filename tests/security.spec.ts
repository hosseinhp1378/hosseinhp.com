import { expect, test } from "@playwright/test";

// CONSTRAINTS.md "Security headers": every page runs under the site's
// Content-Security-Policy, as the host will send it: the header from
// public/_headers (scripts/serve-out.mjs applies it) and each page's <meta>
// with its own inline scripts' hashes (scripts/finish-html.mjs). The site's
// own scripts all run, the world included, and a script that isn't one of
// them doesn't.

const PAGES = ["/", "/cv", "/now", "/colophon", "/work/photo-shark", "/work/parts-creator", "/work/crypto-alerts", "/work/flutter-cortex", "/work/how-i-built-this", "/walked-off"];
type Blocked = { blocked: string[]; injected?: boolean };

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as Blocked;
    w.blocked = [];
    document.addEventListener("securitypolicyviolation", (e) => w.blocked.push(`${e.effectiveDirective} ${e.blockedURI}`));
  });
});

for (const path of PAGES) {
  test(`${path} runs under the policy, with its own scripts only`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
    // HSTS goes up in stages from a week (public/_headers), never down
    expect(Number(/^max-age=(\d+)/.exec(res?.headers()["strict-transport-security"] ?? "")?.[1])).toBeGreaterThanOrEqual(604_800);
    expect(await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content")).toMatch(/'sha256-/);
    if (path === "/") {
      await page.waitForFunction(() => (window as unknown as { __world?: { ready: boolean } }).__world?.ready === true, null, { timeout: 30_000 });
    }
    await page.evaluate(() => {
      const s = document.createElement("script");
      s.textContent = "window.injected = true";
      document.body.append(s);
    });
    expect(await page.evaluate(() => (window as unknown as Blocked).injected === true)).toBe(false);
    // the injected script is the one thing blocked
    await expect.poll(() => page.evaluate(() => (window as unknown as Blocked).blocked)).toEqual(["script-src-elem inline"]);
  });
}
