import type { CaseStudy } from "../../types";

export const photoShark: CaseStudy = {
  slug: "photo-shark",
  name: "Photo Shark",
  kicker: "Offline-first photo capture for automotive dismantlers",
  context: "CodeBeeX · Android · B2B",
  period: "Since Apr 2024",
  role: "Lead developer",
  status: "Live on Google Play",
  meta: {
    title: "Photo Shark: offline-first photo capture | Hossein Hosseinpour",
    description:
      "How I led Photo Shark, an offline-first Flutter app that handles 10,000+ images in low-connectivity yards with 100% data integrity on reconnection.",
  },
  tldr: {
    problem: "Dismantlers photograph every vehicle and part, often where the signal is weak or gone.",
    role: "Lead developer. I took a prototype my colleagues started and brought it to production.",
    outcome: "It handles 10,000+ images in low-connectivity environments with 100% data integrity on reconnection.",
  },
  dig: {
    paragraphs: [
      "Photo Shark is a B2B Android app for automotive dismantlers. Following guided shooting recipes in the app, they photograph each vehicle and the parts that come off it, and the photos end up on the company's Odoo server.",
      "The constraints come from the yards. Connectivity is weak or missing, and every Android phone exposes its cameras differently. A photo that exists only on a phone must not be lost.",
    ],
  },
  set: {
    paragraphs: [
      "Photos and albums live in SQLite through Drift, and every upload is a task in a persistent queue. A background isolate works through the queue whenever the network allows and reports back to the UI through IsolateNameServer messaging. The queue survives the app being killed, and an atomic check-and-set prevents races.",
      "Photos go out sorted by shooting step and zipped individually with a JSON manifest, through Dio with auth interceptors. Old photos that already synced are deleted after a configurable threshold, files and database records both.",
      "The camera got its own pipeline. A custom preview handles portrait and landscape, computes the crop for ffmpeg in real time and masks the frame: 16:9 for vehicles, 1:1 for parts. 4 lens-selection strategies, with cached detection and a user override, pick the right lens on each device.",
      "I also added OAuth 2.0 / OIDC single sign-on with PKCE next to password login. Its unit tests include the RFC 7636 test vector.",
    ],
  },
  spike: {
    paragraphs: [
      "Photo Shark is live on Google Play.",
      "I cut most of its 47 git tags.",
      "I also built its companion web dashboard in Vue 3 and TypeScript, as sole developer, in about four weeks.",
    ],
  },
  hindsight: {
    proposed: false,
    paragraphs: [
      "Write the sync rules down before building the screens: what uploads, in what order, and when a synced photo may be deleted.",
      "Settle device support early. The camera pipeline ended up with 4 lens-selection strategies because Android phones expose their cameras so differently.",
    ],
  },
  stack: [
    "Flutter",
    "Dart",
    "Drift / SQLite",
    "Isolates",
    "Provider",
    "Dio",
    "camera",
    "ffmpeg",
    "mobile_scanner",
    "OAuth 2.0 / OIDC",
  ],
  links: [
    { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.codebeex.photoshark" },
  ],
  metric: { value: "10,000+", label: "images, 100% intact on reconnection", project: "photo-shark" },
  screens: {
    kind: "phone",
    caption: "Photo Shark's promotional screenshots, in Italian.",
    items: [
      {
        src: "/work/photo-shark/home",
        width: 393,
        height: 852,
        alt: "The home screen asks what to photograph, with tiles for vehicles, parts and two more categories. Italian caption: “Your fleet, close at hand.”",
      },
      {
        src: "/work/photo-shark/barcode",
        width: 393,
        height: 852,
        alt: "The scanner view, with a barcode inside its frame. Italian caption: “Frame the barcode.”",
      },
      {
        src: "/work/photo-shark/drafts",
        width: 393,
        height: 852,
        alt: "A list of vehicle photo sets, each with a barcode, a date and a ready mark, above tabs for new, drafts and synced. Italian caption: “Manage everything you need in one place.”",
      },
    ],
  },
  exploded: {
    layers: [
      { id: "ui", name: "Camera and albums", detail: "Custom aspect-ratio preview, 16:9 for vehicles and 1:1 for parts. The lens is picked per device." },
      { id: "state", name: "App state", detail: "Provider." },
      { id: "db", name: "Local database", detail: "Drift on SQLite: albums, photos and sync tasks." },
      { id: "queue", name: "Sync queue", detail: "Persistent tasks with an atomic check-and-set. It survives the app being killed." },
      { id: "worker", name: "Background isolate", detail: "Works through the queue when the network allows, and reports to the UI through IsolateNameServer." },
      { id: "upload", name: "Upload pipeline", detail: "Photos sorted by step and zipped with a JSON manifest, sent through Dio with auth interceptors." },
      { id: "server", name: "Odoo server", detail: "Where the photo archive ends up." },
    ],
    focus: "queue",
    hop: "server",
    callout: "Watch the queue: it outlives the app.",
    caption:
      "Exploded view of Photo Shark: the camera screen, app state, a SQLite database, a persistent sync queue, a background isolate, the upload pipeline and the Odoo server. The queue is circled, because it survives the app being killed.",
  },
};
