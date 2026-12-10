import type { HardProblem, Lesson } from "../types";

// Real problems from the projects, each with what the code does about it.
// Phase 1 decides which outcome in the world opens them.
export const hardProblems: HardProblem[] = [
  {
    id: "ps-no-signal",
    problem: "No signal in the dismantling yard",
    project: "photo-shark",
    fix: "Photos wait in a local SQLite queue and upload when the connection comes back.",
  },
  {
    id: "ps-app-killed",
    problem: "App killed mid-upload",
    project: "photo-shark",
    fix: "The queue is persisted, so the upload task survives the kill.",
  },
  {
    id: "ps-race",
    problem: "A race in the sync queue",
    project: "photo-shark",
    fix: "An atomic check-and-set closes it.",
  },
  {
    id: "pc-forms",
    problem: "Each part type needs its own form",
    project: "parts-creator",
    fix: "Fields and validation come from backend definitions, one set per part type.",
  },
  {
    id: "pc-iframe",
    problem: "Flutter Web inside Odoo's page",
    project: "parts-creator",
    fix: "CSP rules that allow wasm and CanvasKit, and cache headers so each deploy reaches the browser.",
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
    fix: "The alarm runs in native Kotlin and starts before Flutter wakes up.",
  },
  {
    id: "ca-jank",
    problem: "Scrolling drops to ~52 fps",
    project: "crypto-alerts",
    fix: "Blur only where something moves behind it, icons decoded at their painted size: back to 120 fps.",
  },
  {
    id: "ig-network",
    problem: "The warehouse network drops mid-transfer",
    project: "inventory-genius",
    fix: "A connectivity check, then a health probe, then retries with exponential backoff.",
  },
  {
    id: "ig-scanner",
    problem: "A laser scanner types a whole barcode at once",
    project: "inventory-genius",
    fix: "A 200 ms debounce reads the burst as one scan and submits it.",
  },
  {
    id: "ym-rtl",
    problem: "Seven languages, one of them right to left",
    project: "yard-manager",
    fix: "7 locales, with Arabic laid out right to left.",
  },
  {
    id: "fc-drift",
    problem: "The coding agent drifts off the architecture",
    project: "flutter-cortex",
    fix: "48 pattern docs, a review constitution and breaking-change guards keep it layer-first.",
  },
  {
    id: "pricer-stale",
    problem: "Stale data in an infinite scroll",
    project: "pricer",
    fix: "Version tracking keeps stale responses from rendering.",
  },
  {
    id: "vk-rerender",
    problem: "Re-renders slow the app's start-up",
    project: "vasetkala",
    fix: "Reworked Redux state: start-up 20% faster.",
  },
];

// Problems that got through. Each one is a real lesson from the record, and
// links to the case study's notes on what I'd do differently.
export const lessons: Lesson[] = [
  {
    id: "ca-intro",
    problem: "An intro screen before login",
    project: "crypto-alerts",
    lesson:
      "It lost 23.8% of new installs before they reached a login field. New installs now go straight to login, and the screen stays tracked for a re-test.",
  },
  {
    id: "ca-push",
    problem: "A push failure the server logs never showed",
    project: "crypto-alerts",
    lesson:
      "The cause sat above the HTTP call: an unbounded async call, a Keychain read error and leaked FCM subscriptions. I fixed them.",
  },
];
