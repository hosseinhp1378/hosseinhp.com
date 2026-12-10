import type { CaseStudy } from "../../types";

export const partsCreator: CaseStudy = {
  slug: "parts-creator",
  name: "Parts Creator",
  kicker: "Cataloging used car parts, inside Odoo",
  context: "CodeBeeX · Flutter Web in Odoo 16 · B2B",
  period: "Since Jul 2024",
  role: "Sole developer of the app",
  status: "Used by Italian car-recycling yards",
  meta: {
    title: "Parts Creator: cataloging spare parts in Flutter Web | Hossein Hosseinpour",
    description:
      "How I built Parts Creator, a Flutter Web app inside Odoo 16 for cataloging parts from end-of-life vehicles. It cut cataloging time by 40%.",
  },
  tldr: {
    problem: "Recycling yards catalog the reusable parts of every end-of-life vehicle, and each part type needs its own data.",
    role: "Sole developer of the app since July 2024.",
    outcome: "Cataloging takes 40% less time.",
  },
  dig: {
    paragraphs: [
      "Parts Creator is where Italian car-recycling yards catalog, survey and price the spare parts they take from end-of-life vehicles. It's a Flutter Web app that runs inside Odoo 16, the business software the rest of PartsCoder is built on.",
      "Two things made it hard. Every part type needs its own fields. And Odoo's web pages weren't built to host a Flutter app: Flutter Web needs wasm (WebAssembly) and CanvasKit, its drawing engine, so the page's security rules had to allow them.",
    ],
  },
  set: {
    paragraphs: [
      "The forms come from the backend. For each part type, the app draws the fields and their checks from definitions the backend sends.",
      "Parts sit in an animated tree that you can search, with drag and drop, and parts get their category automatically. Template overlays come from a resolver service: the app sends it the vehicle's VIN and the items, and it streams the matches back in NDJSON (one JSON record per line). Results arrive in batches, with a loading indicator on each item.",
      "Some of the work gets printed. The app builds PDFs in the browser from the catalog, and sends barcode labels in ZPL, a language for label printers, through Odoo's report engine.",
      "A third-party 3D viewer runs in an iframe (a page inside the page), with wallet-based access control. I wrote most of the bridge between them: it reads the vehicle's VIN from the URL, handles the viewer's events and passes messages to the Flutter app with postMessage, the browser's way for a page and its iframe to send each other messages.",
      "On the Odoo side, my colleagues wrote the server code. In it I set the security rules (CSP) for wasm and CanvasKit and the cache headers for new releases, and I added the menu entries for new pages. On the page that hosts the app, I wrote a loading screen in vanilla JavaScript (no framework) and self-hosted pdf.js, a PDF library.",
    ],
    points: [
      "Dismantling lists with tree editing",
      "A qualification flow with scan-only templates and survey prefill",
      "A workshop calendar",
    ],
  },
  spike: {
    paragraphs: [
      "Italian car-recycling yards use it, and I've been its sole developer since July 2024.",
      "The parts tree, the streaming resolver, PDF generation and the 3D bridge all run in the browser, inside Odoo.",
    ],
  },
  hindsight: {
    proposed: false,
    paragraphs: [
      "Agree on the form schema with the backend team early. Every part type's fields and checks come from the backend, so that schema shapes the whole app.",
      "Stream long lists from the start. Template overlays already arrive in NDJSON batches, with progress on each item, and other long lists could work the same way.",
    ],
  },
  stack: [
    "Flutter Web",
    "Dart",
    "Odoo 16",
    "Provider",
    "Dio",
    "NDJSON streaming",
    "pdf / printing",
    "ZPL",
    "JS interop",
    "postMessage",
  ],
  links: [],
  metric: { value: "−40%", label: "cataloging time", project: "parts-creator" },
  screens: {
    kind: "web",
    caption: "Parts Creator's survey flow, in Italian: pick the category and enter the part's serial number, then fill in the fields that part type needs.",
    items: [
      {
        src: "/work/parts-creator/serial",
        width: 1280,
        height: 353,
        alt: "The survey screen: the chosen category, accessories then plastic cover, and a field for the part's serial number.",
      },
      {
        src: "/work/parts-creator/survey",
        width: 1280,
        height: 878,
        alt: "The survey form for that part: its serial number, the vehicle it came from, and the fields its category needs, one of them a drop-down.",
      },
    ],
  },
  exploded: {
    layers: [
      { id: "host", name: "Odoo 16 host page", detail: "Served by colleagues' Odoo controllers, with my CSP rules, cache headers and loading screen." },
      { id: "app", name: "Flutter Web app", detail: "Provider for state, Dio for the APIs." },
      { id: "forms", name: "Dynamic forms", detail: "Fields and their checks for each part type, defined on the backend." },
      { id: "tree", name: "Parts tree", detail: "Animated and searchable, with drag and drop." },
      { id: "stream", name: "Streaming resolver", detail: "NDJSON batches, with progress on each item." },
      { id: "output", name: "PDF and labels", detail: "PDFs built in the browser. ZPL labels go to printers through Odoo's report engine." },
      { id: "viewer", name: "3D viewer bridge", detail: "An iframe that talks to the app through postMessage." },
    ],
    focus: "forms",
    callout: "The backend defines the forms.",
    caption:
      "Exploded view of Parts Creator: the Odoo host page, the Flutter Web app, dynamic forms, the parts tree, the streaming resolver, PDF and label output, and the 3D viewer bridge. The forms layer is circled, because its fields come from backend definitions per part type.",
  },
};
