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
    exploded: {
      layers: [
        {
          id: "scan",
          name: "Scanning",
          detail: "The phone's camera, a Zebra handheld's laser scanner or a typed code. The app waits 200 ms and reads a scanner's burst of keys as one scan.",
        },
        { id: "flows", name: "Workflows", detail: "Transfers, stock counts and returns, each with a cart. Counts and returns are checked before they're sent." },
        { id: "state", name: "App state", detail: "Riverpod, with Freezed models made by code generation." },
        {
          id: "network",
          name: "Network layer",
          detail: "A connectivity check, then a health probe, then retries that wait a little longer each time.",
        },
        { id: "auth", name: "Sign-in", detail: "JWT sessions that refresh in the background, even in the middle of a task." },
        { id: "backend", name: "PartsCoder backend", detail: "Where the stock records live." },
      ],
      focus: "network",
      hop: "backend",
      callout: "Three layers handle a weak warehouse network.",
      caption:
        "How Inventory Genius is built: scanning, the workflows, app state, a three-layer network layer, sign-in and the PartsCoder backend. The network layer is marked, because the warehouse network can drop.",
    },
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
    exploded: {
      layers: [
        { id: "screens", name: "Screens", detail: "Phone and tablet layouts in 7 languages, with Arabic laid out right to left." },
        { id: "scanner", name: "Scanner", detail: "Single scans and multi-step scan flows for Code128, Code39 and QR codes." },
        { id: "forms", name: "Survey forms", detail: "Vehicle survey forms built from sealed union types, with a draft saved for each vehicle." },
        { id: "providers", name: "Providers", detail: "Riverpod providers hold the state and connect the layers." },
        { id: "repositories", name: "Repositories", detail: "The business logic, kept out of the screens." },
        { id: "services", name: "Services and sign-in", detail: "Dio services. Sign-in uses two tokens that refresh by themselves, in three steps." },
        { id: "backend", name: "Backend API", detail: "PartsCoder's services." },
      ],
      focus: "repositories",
      hop: "backend",
      // the sheet that unrolls in the world's scene (OK'd by Hossein on 2026-12-12)
      words: { sheet: "CLAUDE.md" },
      callout: "The business logic stays out of the screens, and a 741-line CLAUDE.md writes the rules down.",
      caption:
        "How Yard Manager is built: screens, the scanner, survey forms, providers, repositories, services with sign-in, and the backend API. The repositories are marked: the business logic stays out of the screens, and a 741-line CLAUDE.md writes the rules down.",
    },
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
    exploded: {
      layers: [
        { id: "tabs", name: "Lifecycle tabs", detail: "Products move through a 7-stage lifecycle, one tab for each stage." },
        {
          id: "scroll",
          name: "Infinite scroll",
          detail: "More products load as you scroll, and version tracking ignores any response that arrives out of date.",
        },
        { id: "optimistic", name: "Optimistic updates", detail: "Ratings and the not-publishable switch change at once, and roll back on an error." },
        { id: "bulk", name: "Bulk pricing", detail: "Discounts and boosts in percent or as a fixed amount, with Italian decimal commas accepted." },
        { id: "state", name: "State", detail: "React Context, with the whole lifecycle in one custom hook." },
        { id: "odoo", name: "Inside Odoo", detail: "A static Next.js export, served from an Odoo module." },
      ],
      focus: "scroll",
      callout: "Version tracking keeps old responses from overwriting new ones.",
      caption:
        "How Pricer is built: lifecycle tabs, infinite scroll, optimistic updates, bulk pricing, the state and the Odoo module it ships in. Infinite scroll is marked: version tracking keeps old responses from overwriting new ones.",
    },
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
    exploded: {
      layers: [
        { id: "grids", name: "Data grids", detail: "PlutoGrid and Syncfusion data grids." },
        { id: "search", name: "Part-number search", detail: "Search by part number, with partial matches, caching and color-coded results in PlutoGrid." },
        { id: "compat", name: "Compatibility", detail: "Which vehicles each part fits, looked up and cached for the session." },
        { id: "availability", name: "Live availability", detail: "Stock for each part, read from Inventory Genius." },
        { id: "integration", name: "Integration layer", detail: "5 services behind one layer. They differ in sign-in and API version." },
        { id: "writes", name: "Odoo writes", detail: "A CSRF token, read from the host page, goes with every write to Odoo." },
      ],
      focus: "integration",
      callout: "Five services that differ in sign-in and API version, behind one layer.",
      caption:
        "How Multiplier Analysis is built: data grids, part-number search, compatibility lookups, live availability, the integration layer and Odoo writes. The integration layer is marked: five services that differ in sign-in and API version, behind one layer.",
    },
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
