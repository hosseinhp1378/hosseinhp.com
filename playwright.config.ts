import { defineConfig } from "@playwright/test";

const PORT = 4174;

// The browser suite behind the Playwright rows in CONSTRAINTS.md. It runs
// against the static export (`npm run build` first), served the way production
// serves it, in the installed Chrome: no browser download.
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: 4,
  reporter: [["list"]],
  forbidOnly: true,
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: "chrome",
    viewport: { width: 360, height: 800 },
  },
  projects: [
    { name: "site", testIgnore: /(inp|cls)\.spec\.ts/ },
    // INP runs alone, after everything else: at 4x CPU throttling, parallel
    // workers would measure the machine, not the site.
    { name: "inp", testMatch: /inp\.spec\.ts/, dependencies: ["site"] },
    // Throttled first-visit CLS: about two minutes, so it runs at milestones
    // and against preview deploys (npm run test:cls), not at every task end.
    { name: "cls", testMatch: /cls\.spec\.ts/ },
  ],
  webServer: {
    command: "node scripts/serve-out.mjs",
    env: { PORT: String(PORT) },
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
});
