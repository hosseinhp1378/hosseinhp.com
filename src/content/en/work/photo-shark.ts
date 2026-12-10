import type { CaseStudy } from "../../types";

export const photoShark: CaseStudy = {
  slug: "photo-shark",
  name: "Photo Shark",
  kicker: "An offline-first photo app for car dismantlers",
  context: "CodeBeeX · Android · B2B",
  period: "Since Apr 2024",
  role: "Lead developer",
  status: "Live on Google Play",
  meta: {
    title: "Photo Shark: offline-first photo capture | Hossein Hosseinpour",
    description:
      "How I led Photo Shark, an offline-first Flutter app: 10,000+ images in yards with a weak signal, and 100% of the data intact when the connection returns.",
  },
  tldr: {
    problem: "Dismantlers photograph every vehicle and part, often where the signal is weak or gone.",
    role: "Lead developer. I took a prototype my colleagues started and brought it to production.",
    outcome: "It handles 10,000+ images where the signal is weak, and 100% of the data arrives intact when the connection comes back.",
  },
  dig: {
    paragraphs: [
      "Photo Shark is an Android app for car dismantlers. It guides them through a photo recipe for each vehicle and for the parts that come off it. The photos end up on an Odoo server: Odoo is the business software CodeBeeX builds its PartsCoder suite on.",
      "The yards make it hard. The signal is weak or missing, and every Android phone handles its cameras differently. A photo that exists only on a phone must never be lost.",
    ],
  },
  set: {
    paragraphs: [
      "Photos and albums are saved on the phone in SQLite, through Drift, a database library for Flutter. Every upload is a task in a queue that's saved too. A background isolate (Dart's way of running work off the main thread) works through the queue whenever there's a network. It reports back to the screen through IsolateNameServer (Flutter's registry that lets one isolate message another).",
      "The queue survives the app being killed. An atomic check-and-set (the check and the update happen in one step) prevents race conditions.",
      "Photos go out sorted by shooting step, zipped one by one, each with a JSON manifest: a small file of details about that photo. Dio, an HTTP client for Flutter, sends them through auth interceptors (code that adds the sign-in token to every request). Old photos that have already synced are deleted after a configurable threshold: both the files and their database records.",
      "The camera has its own pipeline. A custom preview works in portrait and landscape, works out the crop for ffmpeg (a tool for processing video and images) as you shoot, and masks the frame: 16:9 for vehicles, 1:1 for parts. To pick the right lens on each phone, the app has 4 lens-selection strategies. It remembers what it detected, and the user can override it.",
      "I also added single sign-on next to the password login: OAuth 2.0 / OIDC (OpenID Connect, the sign-in layer on top of OAuth 2.0) with PKCE, a one-time secret that stops an intercepted sign-in code from being used. Its unit tests include the test vector from RFC 7636, the PKCE standard.",
    ],
  },
  spike: {
    paragraphs: [
      "Photo Shark is live on Google Play.",
      "I cut most of its git tags (each one marks a version).",
      "I also built its companion web dashboard in Vue 3 and TypeScript, as sole developer, in about four weeks.",
    ],
  },
  hindsight: {
    proposed: false,
    paragraphs: [
      "Write the sync rules down before building the screens: what uploads, in what order, and when a synced photo may be deleted.",
      "Work out device support early. The camera pipeline ended up with 4 lens-selection strategies because Android phones handle their cameras so differently.",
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
  metric: { value: "10,000+", label: "images, 100% intact when the connection returns", project: "photo-shark" },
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
      { id: "state", name: "App state", detail: "Provider, a state library for Flutter." },
      { id: "db", name: "Local database", detail: "Drift on SQLite: albums, photos and sync tasks." },
      { id: "queue", name: "Sync queue", detail: "Tasks saved on the phone, with an atomic check-and-set. It survives the app being killed." },
      { id: "worker", name: "Background isolate", detail: "Works through the queue when there's a network, and reports to the screen through IsolateNameServer." },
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
