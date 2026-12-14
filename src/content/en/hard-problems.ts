import type { HardProblem, Lesson } from "../types";

// Real problems from the projects, each with what the code does about it. In
// the gym, every dig opens the next one (WORLD.md).
export const hardProblems: HardProblem[] = [
  {
    id: "ps-no-signal",
    problem: "No signal in the dismantling yard",
    project: "photo-shark",
    fix: "Photos wait in a queue on the phone and upload when the connection comes back.",
  },
  {
    id: "ps-app-killed",
    problem: "The app is killed in the middle of an upload",
    project: "photo-shark",
    fix: "The upload task waits in a saved queue, so it survives the app being killed.",
  },
  {
    id: "ps-race",
    problem: "A race condition in the sync queue",
    project: "photo-shark",
    fix: "The check and the update now happen in one step (an atomic check-and-set), which closes the race.",
  },
  {
    id: "pc-forms",
    problem: "Each part type needs its own form",
    project: "parts-creator",
    fix: "The fields and their checks come from the backend, one set for each part type.",
  },
  {
    id: "pc-iframe",
    problem: "Flutter Web inside Odoo's page",
    project: "parts-creator",
    fix: "I set security rules (CSP) that allow wasm and CanvasKit, and cache headers so every new release reaches the browser.",
  },
  {
    id: "ca-spike",
    problem: "The price moves while you sleep",
    project: "crypto-alerts",
    fix: "A full-screen alarm rings when the price crosses your level.",
  },
  {
    id: "ca-low-memory",
    problem: "An alarm on a phone short of memory",
    project: "crypto-alerts",
    fix: "The alarm runs in native Kotlin code, so it rings even before Flutter starts.",
  },
  {
    id: "ca-jank",
    problem: "Scrolling drops to ~52 fps",
    project: "crypto-alerts",
    fix: "I removed blur where nothing moved behind it and decoded the coin icons at the size they're shown. Scrolling went back to 120 fps.",
  },
  {
    id: "ig-network",
    problem: "The warehouse network drops in the middle of a transfer",
    project: "inventory-genius",
    fix: "The app checks the connection, then checks the server, then retries, waiting a little longer each time.",
  },
  {
    id: "ig-scanner",
    problem: "A laser scanner types a whole barcode at once",
    project: "inventory-genius",
    fix: "The app waits 200 ms, reads the burst as one scan, and sends it.",
  },
  {
    id: "ym-rtl",
    problem: "7 languages, one of them right to left",
    project: "yard-manager",
    fix: "Each language has its own file, the layout mirrors for Arabic, and the app remembers the language you pick.",
  },
  {
    id: "fc-drift",
    problem: "The coding agent drifts off the architecture",
    project: "flutter-cortex",
    fix: "48 pattern docs, a rulebook for reviews and guards against outdated APIs keep it on the project's architecture.",
  },
  {
    id: "pricer-stale",
    problem: "Old data showing up in an infinite list",
    project: "pricer",
    fix: "Version tracking ignores any response that arrives out of date.",
  },
  {
    id: "vk-rerender",
    problem: "Extra re-renders slow down the app's start-up",
    project: "vasetkala",
    fix: "I reworked the Redux state to cut the re-renders. Start-up time improved by 20%.",
  },
];

// Problems that got through. Each one is a real lesson from the record, and
// links to the case study's notes on what I'd do differently. In the gym,
// every ace opens the next one.
export const lessons: Lesson[] = [
  {
    id: "ca-intro",
    problem: "An intro screen before login",
    project: "crypto-alerts",
    lesson:
      "It lost 23.8% of new installs before they reached the login screen. New installs now go straight to login, and the screen is kept for a later re-test.",
  },
  {
    id: "ca-push",
    problem: "A push failure the server logs never showed",
    project: "crypto-alerts",
    lesson:
      "The cause was in the app, before any request went out. Among the causes: a call with no time limit, a Keychain read error and leaked push subscriptions. I fixed them.",
  },
];
