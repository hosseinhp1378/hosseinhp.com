import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { getContent } from "../src/content";

// The Quick menu (WORLD.md, "Extras"): Ctrl K or ⌘K, or the footer's button,
// opens a search over the places, the pages and a few actions. The focus stays
// in the search field; the arrows move the mark and Enter runs it.

const c = getContent();
const qm = c.quickMenu;
type Probe = { ready: boolean; settled: number; running: boolean };

const ready = (page: Page) => page.waitForFunction(() => (window as unknown as { __world?: Probe }).__world?.ready === true, null, { timeout: 30_000 });
const restsAt = (page: Page, at: number) =>
  page.waitForFunction(
    (i) => {
      const w = (window as unknown as { __world?: Probe }).__world;
      return w?.settled === i && !w.running;
    },
    at,
    { timeout: 20_000 },
  );
const menu = (page: Page) => page.getByRole("dialog", { name: qm.label });
const marked = (page: Page) => menu(page).locator('[role="option"][aria-selected="true"]');
// The shortcut works once the page's script runs; the footer's button shows it.
const running = (page: Page) => expect(page.locator("footer").getByRole("button", { name: new RegExp(`^${qm.label}`) })).toBeEnabled();

test("Ctrl K opens it, a search finds a place, and Enter goes there", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await page.keyboard.press("Control+k");
  await expect(menu(page)).toBeVisible();
  const field = menu(page).getByRole("combobox", { name: qm.search });
  await expect(field).toBeFocused();
  await field.fill("desk");
  const desk = c.world.places[1];
  await expect(marked(page)).toHaveText(desk.heading);
  await expect(field).toHaveAttribute("aria-activedescendant", (await marked(page).getAttribute("id")) ?? "");
  await page.keyboard.press("Enter");
  await expect(menu(page)).toBeHidden();
  await restsAt(page, 1);
  expect(await page.evaluate(() => location.hash)).toBe(`#${desk.id}`);
  // the focus follows to the place: its first pin
  await expect(page.getByRole("button", { name: desk.props[0].name, exact: true })).toBeFocused();
});

test("⌘K opens it too, the arrows move the mark, and Escape gives the focus back", async ({ page }) => {
  await page.goto("/cv");
  await running(page);
  const back = page.locator("main a.back");
  await back.focus();
  await page.keyboard.press("Meta+k");
  await expect(menu(page)).toBeVisible();
  await expect(marked(page)).toHaveText(c.world.places[0].heading);
  await page.keyboard.press("ArrowDown");
  await expect(marked(page)).toHaveText(c.world.places[1].heading);
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  // up from the first wraps round to the last
  await expect(marked(page)).toHaveText(c.skimBar.copyLabel);
  await page.keyboard.type("nothing like this");
  await expect(menu(page).getByText(qm.empty)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu(page)).toBeHidden();
  await expect(back).toBeFocused();
});

test("on another page it lists places and pages and copies the email, and a place opens the home page there", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/cv");
  await running(page);
  await page.keyboard.press("Control+k");
  const actions = menu(page).getByRole("group", { name: qm.actions }).getByRole("option");
  // Lite mode belongs to the world, on the home page
  await expect(actions).toHaveText([c.skimBar.copyLabel]);
  await expect(menu(page).getByRole("group", { name: qm.pages }).getByRole("option")).toHaveText([
    "CV",
    "Now",
    "Colophon",
    ...c.caseStudies.map((s) => s.name),
  ]);
  await page.keyboard.type("copy");
  await page.keyboard.press("Enter");
  await expect(marked(page)).toHaveText(c.skimBar.copiedLabel);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(c.site.email);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+k");
  await page.keyboard.type("volley");
  await page.keyboard.press("Enter");
  await page.waitForURL((u) => u.pathname === "/" && u.hash === "#gym");
  await restsAt(page, 2);
});

test("on the home page it turns Lite mode on and off", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  const run = async (label: string) => {
    await page.keyboard.press("Control+k");
    await expect(menu(page)).toBeVisible();
    await menu(page).getByRole("option", { name: label, exact: true }).click();
    await expect(menu(page)).toBeHidden();
  };
  // the email, then the Lite switch
  await page.keyboard.press("Control+k");
  await expect(menu(page).getByRole("group", { name: qm.actions }).getByRole("option")).toHaveText([c.skimBar.copyLabel, qm.liteOn]);
  await page.keyboard.press("Escape");
  await run(qm.liteOn);
  await expect(page.locator("html")).toHaveClass(/\blite\b/);
  await expect(page.getByRole("button", { name: c.homeUi.liteMode })).toHaveAttribute("aria-pressed", "true");
  // in Lite mode the switch turns it off
  await page.keyboard.press("Control+k");
  await expect(menu(page).getByRole("group", { name: qm.actions }).getByRole("option")).toHaveText([c.skimBar.copyLabel, qm.liteOff]);
  await page.keyboard.press("Escape");
  await run(qm.liteOff);
  await expect(page.locator("html")).not.toHaveClass(/\blite\b/);
  await expect(page.locator("#world")).toBeVisible();
});

test("the footer's button opens it for touch and mouse, and Close closes it", async ({ page }) => {
  await page.goto("/now");
  const button = page.locator("footer").getByRole("button", { name: new RegExp(`^${qm.label}`) });
  await button.click();
  await expect(menu(page)).toBeVisible();
  const axe = await new AxeBuilder({ page }).include("dialog.qm").analyze();
  const serious = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  await menu(page).getByRole("button", { name: c.homeUi.close }).click();
  await expect(menu(page)).toBeHidden();
  await expect(button).toBeFocused();
});
