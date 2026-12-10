import type { CaseStudy } from "../../types";

export const partsCreator: CaseStudy = {
  slug: "parts-creator",
  name: "Parts Creator",
  kicker: "Cataloging used car parts, inside Odoo",
  context: "CodeBeeX · Flutter Web in Odoo 16 · B2B",
  period: "Since Jul 2024",
  role: "Sole developer of the app",
  status: "Used by Italian auto-recycling yards",
  meta: {
    title: "Parts Creator: cataloging spare parts in Flutter Web | Hossein Hosseinpour",
    description:
      "How I built Parts Creator, a Flutter Web app inside Odoo 16 for cataloging parts from end-of-life vehicles. It cut cataloging time by 40%.",
  },
  tldr: {
    problem: "Recycling yards catalog the reusable parts of every end-of-life vehicle, and each part type needs its own data.",
    role: "Sole developer of the app since July 2024.",
    outcome: "Cataloging time down 40%.",
  },
  dig: {
    paragraphs: [
      "Parts Creator is where Italian auto-recycling yards catalog, survey and price the spare parts they take from end-of-life vehicles. It's a Flutter Web app embedded in Odoo 16, where the rest of PartsCoder lives.",
      "Two constraints shaped it. Every part type needs its own fields, and Odoo's web client was never built to host a Flutter app: Flutter Web needs wasm and CanvasKit, so the host page's security policy had to allow them.",
    ],
  },
  set: {
    paragraphs: [
      "Forms come from the backend. The app renders each part type's fields and validation from backend definitions.",
      "Parts sit in an animated, searchable tree with drag and drop and automatic category assignment. Template overlays resolve through an NDJSON streaming API, so results arrive in batches, with a loading indicator on each item.",
      "Some output has to leave the screen. The app builds PDFs in the browser from the catalog state and sends ZPL barcode labels to label printers through Odoo's report engine.",
      "A third-party 3D viewer runs in an iframe, with wallet-based access control. I wrote most of the bridge: it reads the VIN from the URL, handles the viewer's events and relays messages to the Flutter app with postMessage.",
      "On the Odoo side, the controllers are my colleagues' work. In them I set the CSP rules for wasm and CanvasKit and the cache headers for deploys, and I added the menu entries for new pages. On the host page I wrote a vanilla JavaScript loading screen and self-hosted pdf.js.",
    ],
    points: [
      "Dismantling lists with tree editing",
      "A qualification flow with scan-only templates and survey prefill",
      "A workshop calendar",
    ],
  },
  spike: {
    paragraphs: [
      "Italian auto-recycling yards use it, and I've been its sole developer since July 2024.",
      "The parts tree, the streaming resolver, PDF generation and the 3D bridge all run in the browser, inside Odoo.",
    ],
  },
  postMatch: {
    proposed: false,
    paragraphs: [
      "Pin down the form schema with the backend team early. Every part type's fields and validation come from backend definitions, so that schema shapes the whole app.",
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
      { id: "forms", name: "Dynamic forms", detail: "Fields and validation per part type, defined on the backend." },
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
