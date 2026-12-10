import type { CaseStudy } from "../../types";

export const cryptoAlerts: CaseStudy = {
  slug: "crypto-alerts",
  name: "Crypto Alerts & Alarms",
  kicker: "A price alert that wakes you up",
  context: "Co-owned side project · Flutter · Android and iOS",
  period: "Since Jan 2026",
  role: "Co-owner and sole mobile engineer",
  status: "Live on Google Play. The iOS build isn't on the App Store yet.",
  meta: {
    title: "Crypto Alerts & Alarms: price alerts that ring | Hossein Hosseinpour",
    description:
      "How I built Crypto Alerts & Alarms, a Flutter app with about 1K monthly active users on Google Play: full-screen alarms, a native Kotlin alarm engine, PostHog and RevenueCat.",
  },
  tldr: {
    problem: "A price alert you sleep through is useless. This one has to ring like an alarm.",
    role: "Co-owner and sole mobile engineer. A colleague built the Rust backend.",
    outcome: "About 1K monthly active users and 4K downloads on Google Play.",
  },
  dig: {
    paragraphs: [
      "Crypto Alerts & Alarms watches prices on crypto exchanges and Solana tokens. When a price crosses your level, the app rings a full-screen alarm instead of sending one more notification. Alerts can also arrive as a push notification or on Telegram.",
      "An alarm has to ring every time, on a locked phone and on a phone short of memory. And setting a precise price level has to be quick on a small screen, 360 dp wide.",
    ],
  },
  set: {
    paragraphs: [
      "The app is Flutter with Riverpod 3, Freezed and Drift. Live prices arrive through Riverpod stream providers. The coin catalog is cached in SQLite through Drift, and a test proves that upgrading from the v1 schema, as it shipped, keeps every existing row.",
      "The alarm itself is native. It used to depend on a Dart background isolate booting, which can fail on a low-memory or OEM-managed phone and leave an alarm app silent. I moved the sound, the volume, the notification, the full-screen intent and the stop button into native Kotlin, built around a foreground service. It starts from the push message, before Flutter wakes up. On iOS, the tone you picked reaches a locked iPhone through APNs.",
      "For the alert composer I made 57 design frames and prototyped 14 ways to set a price level as interactive demos. The one I built is a ruler: a fixed needle over a scrolling logarithmic price scale. I wrote the build spec, then built the screens and their widget tests with Claude Code, and compared the result with the frames one by one.",
      "49 PostHog events cover the funnel, from sign-in through purchase to the alarm. RevenueCat runs the subscriptions and the paywall variants.",
      "Most commits are co-authored with Claude Code, and the gates are mine: a CLAUDE.md and 15 path-scoped rules for context, 16 written specs, adversarial reviews, mutation-checked tests, and release builds for iOS and Android.",
    ],
  },
  spike: {
    paragraphs: [
      "I took the iOS build through TestFlight to App Store submission, and it isn't live yet.",
      "Scrolling went from ~52 fps back to 120 fps on a 120 Hz phone after I removed blur where nothing moved behind it and decoded coin icons at their painted size. Fetching coin artwork on first paint instead of bundling it took 17 MB off the release APK.",
      "The funnel showed an intro screen losing 23.8% of new installs before they reached a login field, so new installs now go straight to login.",
      "I also fixed a production push failure that server logs never showed: an unbounded async call, a Keychain read error and leaked FCM subscriptions.",
    ],
  },
  hindsight: {
    proposed: false,
    paragraphs: [
      "Put the alarm in native code from the start. Its sound first depended on a Dart background isolate, and that isolate can fail to boot on a low-memory phone.",
      "Put every screen in the funnel from the first release. Funnel data is how I found the intro screen losing 23.8% of new installs.",
    ],
  },
  stack: [
    "Flutter",
    "Dart",
    "Riverpod 3",
    "Freezed",
    "Drift / SQLite",
    "Kotlin",
    "Swift (notification handling)",
    "FCM",
    "APNs",
    "RevenueCat",
    "PostHog",
    "Claude Code",
  ],
  links: [
    { label: "getcryptoalert.com", href: "https://getcryptoalert.com" },
    { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.appsfromzero.sentinel" },
  ],
  metric: { value: "~1K", label: "monthly active users", project: "crypto-alerts" },
  screens: {
    kind: "phone",
    caption: "Screens from the app: the alert composer with its ruler, a full-screen alarm and the alerts list.",
    items: [
      {
        src: "/work/crypto-alerts/composer",
        width: 600,
        height: 1191,
        alt: "The alert composer: a target price for BTC/USDT set on the ruler, suggested levels below it, and delivery by push, alarm or Telegram.",
      },
      {
        src: "/work/crypto-alerts/alarm",
        width: 600,
        height: 1191,
        alt: "The full-screen alarm: “BTC/USDT is UP”, the price move, and a Stop button.",
      },
      {
        src: "/work/crypto-alerts/alerts",
        width: 600,
        height: 1191,
        alt: "The alerts list: crypto pairs and Solana tokens, each with its levels, how far the price has to go, and an on-off switch.",
      },
    ],
  },
  exploded: {
    layers: [
      { id: "ui", name: "App screens", detail: "A ruler over a logarithmic price scale, and price rails drawn with CustomPainter." },
      { id: "state", name: "State", detail: "Riverpod 3 stream providers for live prices, Freezed models." },
      { id: "db", name: "Local database", detail: "Drift on SQLite. A test upgrades the shipped v1 schema without losing rows." },
      { id: "native", name: "Native alarm engine", detail: "Kotlin: a foreground service, FCM push handling, a full-screen intent, audio focus and a wake lock." },
      { id: "push", name: "Push", detail: "FCM on Android. On iOS, APNs carries the tone you picked." },
      { id: "backend", name: "Backend", detail: "Rust, built by a colleague. It sends the alert as a push message." },
      { id: "product", name: "Product data", detail: "49 PostHog events, plus RevenueCat subscriptions and paywall variants." },
    ],
    focus: "native",
    hop: "push",
    callout: "The alarm rings before Flutter wakes up.",
    caption:
      "Exploded view of Crypto Alerts & Alarms: on the phone, the composer and dashboard, Riverpod state, a Drift database and the native Kotlin alarm engine; off the phone, push delivery, the Rust backend and the analytics layer. The alarm engine is circled, because it starts from the push message before Flutter is running.",
  },
};
