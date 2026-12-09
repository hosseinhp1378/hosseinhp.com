import type { Concede, Shot } from "../types";

// Real failure modes from the projects. Each save is what the code does about it.
export const shots: Shot[] = [
  {
    id: "ps-no-signal",
    shot: "No signal in the dismantling yard",
    project: "photo-shark",
    save: "Photos wait in a local SQLite queue and upload when the connection comes back.",
  },
  {
    id: "ps-app-killed",
    shot: "App killed mid-upload",
    project: "photo-shark",
    save: "The queue is persisted, so the upload task survives the kill.",
  },
  {
    id: "ps-race",
    shot: "A race in the sync queue",
    project: "photo-shark",
    save: "An atomic check-and-set closes it.",
  },
  {
    id: "pc-forms",
    shot: "Each part type needs its own form",
    project: "parts-creator",
    save: "Fields and validation come from backend definitions, one set per part type.",
  },
  {
    id: "pc-iframe",
    shot: "Flutter Web inside Odoo's page",
    project: "parts-creator",
    save: "CSP rules that allow wasm and CanvasKit, and cache headers so each deploy reaches the browser.",
  },
  {
    id: "ca-spike",
    shot: "The price moves while you sleep",
    project: "crypto-alerts",
    save: "A full-screen alarm rings when the price crosses your level.",
  },
  {
    id: "ca-low-memory",
    shot: "An alarm on a phone short of memory",
    project: "crypto-alerts",
    save: "The alarm runs in native Kotlin and starts before Flutter wakes up.",
  },
  {
    id: "ca-jank",
    shot: "Scrolling drops to ~52 fps",
    project: "crypto-alerts",
    save: "Blur only where something moves behind it, icons decoded at their painted size: back to 120 fps.",
  },
  {
    id: "ig-network",
    shot: "The warehouse network drops mid-transfer",
    project: "inventory-genius",
    save: "A connectivity check, then a health probe, then retries with exponential backoff.",
  },
  {
    id: "ig-scanner",
    shot: "A laser scanner types a whole barcode at once",
    project: "inventory-genius",
    save: "A 200 ms debounce reads the burst as one scan and submits it.",
  },
  {
    id: "ym-rtl",
    shot: "Seven languages, one of them right to left",
    project: "yard-manager",
    save: "7 locales, with Arabic laid out right to left.",
  },
  {
    id: "fc-drift",
    shot: "The coding agent drifts off the architecture",
    project: "flutter-cortex",
    save: "48 pattern docs, a review constitution and breaking-change guards keep it layer-first.",
  },
  {
    id: "pricer-stale",
    shot: "Stale data in an infinite scroll",
    project: "pricer",
    save: "Version tracking keeps stale responses from rendering.",
  },
  {
    id: "vk-rerender",
    shot: "Re-renders slow the app's start-up",
    project: "vasetkala",
    save: "Reworked Redux state: start-up 20% faster.",
  },
];

// Goals that went in. Each one is a real lesson from the record, and links to
// the case study's post-match notes.
export const concedes: Concede[] = [
  {
    id: "ca-intro",
    shot: "An intro screen before login",
    project: "crypto-alerts",
    lesson:
      "It lost 23.8% of new installs before they reached a login field. New installs now go straight to login, and the screen stays tracked for a re-test.",
  },
  {
    id: "ca-push",
    shot: "A push failure the server logs never showed",
    project: "crypto-alerts",
    lesson:
      "The cause sat above the HTTP call: an unbounded async call, a Keychain read error and leaked FCM subscriptions. I fixed them.",
  },
];
