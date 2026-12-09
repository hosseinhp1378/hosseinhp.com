import type { Entry } from "../types";

export const entries: Entry[] = [
  {
    slug: "inventory-genius",
    name: "Inventory Genius",
    kicker: "Warehouse inventory, scan by scan",
    context: "CodeBeeX · Android",
    period: "Since Dec 2024",
    role: "Lead developer",
    summary:
      "A warehouse app for scanning, transferring and adjusting stock: 35 screens in 6 languages, live on Google Play. I led it and mentored 2 junior developers on it, cutting their ramp-up time by 50%.",
    highlights: [
      "Scans by camera, by the built-in laser scanner of Zebra handhelds, or by hand, with debounce and paste detection.",
      "Three layers of network resilience: a connectivity check, a health probe, then retries with exponential backoff.",
      "JWT auth that refreshes the session mid-workflow, plus audio and haptic feedback on scans.",
    ],
    stack: ["Flutter", "Riverpod", "Freezed", "Dio", "mobile_scanner", "Fastlane"],
    links: [
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.codebeex.inventory_genius" },
    ],
    metric: { value: "60%", label: "more reliable than the legacy solution", project: "inventory-genius" },
  },
  {
    slug: "yard-manager",
    name: "Yard Manager",
    kicker: "Every vehicle's path through a dismantling yard",
    context: "CodeBeeX · Android",
    period: "Since Aug 2025",
    role: "Sole developer",
    summary:
      "A vehicle-management app for Italian dismantling facilities that follows each vehicle through qualification, location, dismantling and crushing. I built it end to end.",
    highlights: [
      "Two-token JWT auth with a three-tier refresh inside a Dio interceptor.",
      "Single and multi-step barcode scanning (Code128, Code39, QR).",
      "Dynamic vehicle survey forms built on sealed union types, with a draft saved per VIN.",
      "7 languages, including Arabic laid out right to left, and tablet layouts.",
      "A 741-line CLAUDE.md documents the architecture for agents and people alike.",
    ],
    stack: ["Flutter", "Riverpod", "Freezed", "Dio", "mobile_scanner", "PDF"],
    links: [
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.codebeex.yard_manager" },
    ],
    metric: { value: "14 releases", label: "in 15 months", project: "yard-manager" },
  },
  {
    slug: "pricer",
    name: "Pricer",
    kicker: "Pricing used parts across their lifecycle",
    context: "CodeBeeX · Next.js inside Odoo",
    period: "Jun 2025 – Apr 2026",
    role: "Sole developer",
    summary:
      "A Next.js 15 and React 19 pricing UI that tracks products across a 7-stage lifecycle, with bulk discounts and part-number search. It ships as a static export inside an Odoo module.",
    highlights: [
      "Infinite scroll with IntersectionObserver, and version tracking so stale responses don't overwrite fresh ones.",
      "Optimistic updates that roll back on error.",
      "Bulk discount and boost, in percent or as a fixed amount, with Italian decimal commas accepted.",
    ],
    stack: ["Next.js 15", "React 19", "TypeScript", "Tailwind CSS 4"],
    links: [],
  },
  {
    slug: "multiplier-analysis",
    name: "Multiplier Analysis",
    kicker: "Spare-parts data from five services in one view",
    context: "CodeBeeX · Flutter Web inside Odoo",
    period: "Since Mar 2025",
    role: "Lead developer",
    summary:
      "A Flutter Web tool for spare-parts analysis: part-number lookup, vehicle mapping, cross-brand compatibility and live availability, served inside Odoo.",
    highlights: [
      "The services behind the integration layer differ in auth and API version.",
      "Part-number search with partial matches and caching, color-coded in PlutoGrid.",
      "A CSRF token read from the host page and sent on every Odoo write.",
    ],
    stack: ["Flutter Web", "Dart", "PlutoGrid", "Syncfusion DataGrid", "Dio"],
    links: [],
    metric: { value: "5 services", label: "behind one integration layer", project: "multiplier-analysis" },
  },
  {
    slug: "vasetkala",
    name: "VasetKala",
    kicker: "A marketplace app for used goods",
    context: "VasetKala · React Native · Remote",
    period: "Sep 2021 – Aug 2022",
    role: "React Native developer",
    summary:
      "A React Native (TypeScript) marketplace app for buying and selling used goods, shipped on the App Store and Google Play. I worked remotely.",
    // The bullets live on the VasetKala role under Experience, so the home
    // page doesn't print them twice.
    highlights: [],
    stack: ["React Native", "TypeScript", "Redux", "React Navigation"],
    links: [],
    metric: { value: "−30%", label: "crash rates and bug frequency", project: "vasetkala" },
  },
];
