// Every number in the site's copy and where it comes from.
// scripts/check-copy.mjs fails when copy contains a digit that no entry here covers.
// `source` points at lines in the owner's private fact base (PROJECTS_FACTS.md, "PF").
// `status`: "cv" means the claim was already approved for the CV or LinkedIn;
// "facts" means it's recorded in the fact base but published here for the first time;
// "owner" means the owner confirmed it for this site; "log" means it was
// measured while building this site and is recorded in BUILD_LOG.md.
// The first build's measurements return with the meta case study in Phase 5,
// re-measured on this build.

export interface Fact {
  id: string;
  /** How the number appears in copy. Matched as text, on digit boundaries. */
  forms: string[];
  claim: string;
  source: string;
  status: "cv" | "facts" | "owner" | "log";
}

export const facts: Fact[] = [
  // Profile
  { id: "profile.years", forms: ["3.5 years"], claim: "About 3.5 years of professional experience", source: "PF:19", status: "cv" },
  { id: "profile.english", forms: ["C1"], claim: "English C1", source: "PF:22", status: "cv" },
  { id: "profile.italian", forms: ["B1"], claim: "Italian B1", source: "PF:23", status: "cv" },
  { id: "edu.bsc", forms: ["Sep 2017", "Mar 2022", "2017 to 2022"], claim: "B.Sc., Iran University of Science and Technology, Sep 2017 to Mar 2022", source: "PF:30, PF:937", status: "cv" },
  { id: "edu.msc", forms: ["2022 – Jul 2025", "July 2025"], claim: "M.Sc., University of Padua, 2022 to Jul 2025", source: "PF:27", status: "cv" },
  { id: "edu.grad", forms: ["14 July 2025"], claim: "Graduated 14 Jul 2025", source: "PF:27", status: "facts" },
  { id: "cert.api", forms: ["1 Dec 2026"], claim: "Building with the Claude API, issued 1 Dec 2026", source: "PF:35", status: "cv" },
  { id: "cert.mcp", forms: ["5 Dec 2026", "December 2026"], claim: "Introduction to Model Context Protocol, issued 5 Dec 2026", source: "PF:36", status: "cv" },
  { id: "python.learning", forms: ["December 2026"], claim: "Python Tutorial and Exercism Python track finished early Dec 2026", source: "PF:40", status: "facts" },
  { id: "now.updated", forms: ["8 Dec 2026"], claim: "Date the /now page was written", source: "BUILD_LOG.md, Phase 1 (2026-12-08)", status: "owner" },
  { id: "cv.pages", forms: ["1 page"], claim: "The served CV PDF is one page", source: "the served site copy of the CV, built 2026-12-10; pdfinfo: 1 page (BUILD_LOG, 2026-12-10)", status: "owner" },

  // CodeBeeX
  { id: "codebeex.start", forms: ["Apr 2024", "April 2024"], claim: "Joined CodeBeeX in Apr 2024", source: "PF:49", status: "cv" },
  { id: "odoo.version", forms: ["Odoo 16"], claim: "PartsCoder runs on Odoo 16", source: "PF:48", status: "cv" },

  // Photo Shark
  { id: "ps.images", forms: ["10,000+"], claim: "10,000+ images in low-connectivity environments", source: "PF:100", status: "cv" },
  { id: "ps.integrity", forms: ["100%"], claim: "100% data integrity upon reconnection", source: "PF:101", status: "cv" },
  { id: "ps.masks", forms: ["16:9", "1:1"], claim: "Frame masks: 16:9 for vehicles, 1:1 for parts", source: "PF:87", status: "facts" },
  { id: "ps.lenses", forms: ["4 lens-selection strategies"], claim: "4 camera auto-selection strategies", source: "PF:88, PF:980", status: "facts" },
  { id: "ps.oauth", forms: ["OAuth 2.0"], claim: "OAuth 2.0 / OIDC SSO with PKCE", source: "PF:697", status: "cv" },
  { id: "ps.rfc", forms: ["RFC 7636"], claim: "PKCE unit tests include the RFC 7636 appendix B vector", source: "PF:697", status: "facts" },
  { id: "ps.web", forms: ["Vue 3"], claim: "Photo Shark web dashboard in Vue 3, sole developer, about 4 weeks", source: "PF:111, PF:114", status: "cv" },

  // Parts Creator
  { id: "pc.time", forms: ["40%"], claim: "40% reduction in cataloging time", source: "PF:152", status: "cv" },
  { id: "pc.since", forms: ["Jul 2024", "July 2024"], claim: "Sole developer of the app since 2024-07-01", source: "PF:130", status: "cv" },
  { id: "pc.3d", forms: ["3D"], claim: "3D viewer embedded in an iframe", source: "PF:139, PF:153, PF:1062", status: "cv" },

  // Inventory Genius
  { id: "ig.screens", forms: ["35 screens"], claim: "35 screens", source: "PF:161", status: "cv" },
  { id: "ig.languages", forms: ["6 languages"], claim: "6 locales", source: "PF:161, PF:178", status: "cv" },
  { id: "ig.mentoring", forms: ["2 junior developers", "50%"], claim: "Mentored 2 junior developers, ramp-up time cut by 50%", source: "PF:165, PF:189", status: "cv" },
  { id: "ig.reliability", forms: ["60%"], claim: "60% more reliable than the legacy solution", source: "PF:188, PF:855", status: "cv" },
  { id: "ig.since", forms: ["Dec 2024"], claim: "Lead developer since Dec 2024, still his", source: "PF:164; owner, 2026-12-08", status: "owner" },
  { id: "ig.debounce", forms: ["200 ms"], claim: "Scanner burst read as one scan with a 200 ms debounce", source: "PF:668", status: "facts" },

  // Yard Manager
  { id: "ym.releases", forms: ["14 releases"], claim: "14 releases", source: "PF:215", status: "cv" },
  { id: "ym.months", forms: ["15 months"], claim: "14 releases over 15 months", source: "PF:241", status: "facts" },
  { id: "ym.languages", forms: ["7 languages", "7 locales"], claim: "7 languages including Arabic with RTL", source: "PF:216", status: "cv" },
  { id: "ym.claude", forms: ["741-line", "741 lines"], claim: "741-line CLAUDE.md", source: "PF:236, PF:839", status: "cv" },
  { id: "ym.barcodes", forms: ["Code128", "Code39"], claim: "Code128, Code39 and QR scanning", source: "PF:223", status: "facts" },
  { id: "ym.since", forms: ["Aug 2025"], claim: "Sole developer from 2025-08-05", source: "PF:214", status: "facts" },

  // Multiplier Analysis
  { id: "ma.services", forms: ["5 services"], claim: "Integration layer over 5 services", source: "PF:258", status: "cv" },
  { id: "ma.since", forms: ["Mar 2025"], claim: "Lead developer from Mar 2025", source: "PF:251", status: "facts" },

  // Pricer
  { id: "pr.lifecycle", forms: ["7-stage"], claim: "7-stage lifecycle", source: "PF:278", status: "cv" },
  { id: "pr.stack", forms: ["Next.js 15", "React 19", "Tailwind CSS 4"], claim: "Next.js 15, React 19, Tailwind CSS 4", source: "PF:283", status: "cv" },
  { id: "pr.period", forms: ["Jun 2025", "Apr 2026"], claim: "Sole developer, Jun 2025 to Apr 2026", source: "PF:280", status: "facts" },

  // Crypto Alerts & Alarms
  { id: "ca.users", forms: ["~1K", "1K monthly", "~4K", "4K downloads"], claim: "~1K monthly active users and ~4K downloads (Google Play)", source: "PF:370, PF:721", status: "cv" },
  { id: "ca.since", forms: ["Jan 2026"], claim: "Project started 2026-01-01", source: "PF:854, PF:882, PF:1025", status: "cv" },
  { id: "ca.screen", forms: ["360 dp"], claim: "Composer brief written for a 360 dp Android screen", source: "PF:967", status: "facts" },
  { id: "ca.riverpod", forms: ["Riverpod 3"], claim: "Riverpod v3", source: "PF:377, PF:763", status: "facts" },
  { id: "ca.migration", forms: ["v1 schema"], claim: "Migration test writes the v1 schema as shipped and proves the upgrade keeps rows", source: "PF:674", status: "facts" },
  { id: "ca.frames", forms: ["57 design frames"], claim: "57 design frames for the alert composer", source: "PF:381, PF:689", status: "facts" },
  { id: "ca.proposals", forms: ["14 ways"], claim: "14 level-control proposals as interactive demos", source: "PF:381, PF:967; approved for the site at the copy gate (NOTES:51)", status: "facts" },
  { id: "ca.events", forms: ["49 PostHog events"], claim: "49 documented PostHog events", source: "PF:390; approved for the site at the copy gate (NOTES:51)", status: "facts" },
  { id: "ca.context", forms: ["15 path-scoped rules", "16 written specs", "16 specs"], claim: "CLAUDE.md, 15 path-scoped rules, 16 completed specs", source: "PF:451, PF:453, PF:840", status: "cv" },
  { id: "ca.fps", forms: ["~52 fps", "~52", "120 fps", "120 Hz"], claim: "List scrolling ~52 to 120 fps on a 120 Hz phone", source: "PF:867, PF:869", status: "cv" },
  { id: "ca.apk", forms: ["17 MB"], claim: "17 MB off the release APK", source: "PF:868, PF:869", status: "cv" },
  { id: "ca.intro", forms: ["23.8%"], claim: "Intro screen lost 23.8% of new installs before login", source: "PF:392, PF:800", status: "cv" },

  // Flutter Cortex
  { id: "fc.patterns", forms: ["48 pattern docs", "48 architecture pattern docs", "48 patterns"], claim: "48 architecture pattern docs", source: "PF:432", status: "cv" },
  { id: "fc.commands", forms: ["8 agent commands", "8 commands"], claim: "8 custom agent commands", source: "PF:433, PF:452", status: "cv" },
  { id: "fc.budget", forms: ["2 pattern files", "14 categories"], claim: "At most 2 pattern files per task, 14 categories", source: "PF:436", status: "cv" },
  { id: "fc.commits", forms: ["102 commits"], claim: "102 of 102 commits", source: "PF:428", status: "facts" },
  { id: "fc.period", forms: ["Dec 2025", "Mar 2026", "December 2025", "March 2026"], claim: "Dec 2025 to Mar 2026", source: "PF:428", status: "cv" },

  // VasetKala
  { id: "vk.period", forms: ["Sep 2021", "Aug 2022"], claim: "React Native developer, Sep 2021 to Aug 2022", source: "PF:535, PF:938", status: "cv" },
  { id: "vk.crashes", forms: ["30%"], claim: "Crash rates and bug frequency down 30%", source: "PF:540", status: "cv" },
  { id: "vk.mau", forms: ["15%"], claim: "15% increase in monthly active users", source: "PF:541", status: "cv" },
  { id: "vk.startup", forms: ["20%"], claim: "Start-up time improved by 20%", source: "PF:542", status: "cv" },

  // The owner's week and volleyball (Phase 1 interview, 2026-12-10, .private/NOTES.md)
  { id: "week.work", forms: ["8:30", "17:30"], claim: "Works Monday to Friday, 8:30 to 17:30: office Mon, Wed, Fri; home Tue, Thu", source: "owner, 2026-12-10", status: "owner" },
  { id: "week.volleyball", forms: ["21:00", "23:00"], claim: "Plays volleyball Monday and Wednesday, 21:00 to 23:00", source: "owner, 2026-12-10", status: "owner" },
  { id: "volleyball.team", forms: ["Trip2Islanda"], claim: "Plays libero for Trip2Islanda, in a UISP league in Padova", source: "owner, 2026-12-10", status: "owner" },
  { id: "volleyball.since", forms: ["since 2025"], claim: "Has played volleyball since 2025", source: "owner, 2026-12-10", status: "owner" },

  // Names that contain digits
  { id: "names", forms: ["i18n", "S3", "B2B"], claim: "Names that contain digits: i18n, Amazon S3, B2B", source: "PF:73, PF:513, PF:903", status: "cv" },

  // The site itself: the colophon and the 404 page
  { id: "site.next", forms: ["Next.js 16.5.1"], claim: "The site runs on Next.js 16.5.1", source: "package.json", status: "owner" },
  { id: "site.react", forms: ["React 19.3.1"], claim: "The site runs on React 19.3.1", source: "package.json", status: "owner" },
  { id: "site.model", forms: ["Claude Opus 5.5"], claim: "The site is built with Claude Code running Claude Opus 5.5", source: "BUILD_LOG.md, Phase 0", status: "owner" },
  { id: "site.three", forms: ["three.js 0.187.0"], claim: "The world is drawn with three.js 0.187.0", source: "package.json", status: "log" },
  { id: "site.ofl", forms: ["Open Font License 1.1"], claim: "Both fonts are under the SIL Open Font License 1.1", source: "scripts/subset-fonts.py (the Google Fonts sources, OFL 1.1); the fonts' copyright records", status: "log" },
  { id: "site.404", forms: ["404"], claim: "The HTTP status code for an address with no page", source: "RFC 9110, section 15.5.5", status: "owner" },

  // How this site was built (the meta case study): measured, and logged in BUILD_LOG.md
  // The two builds
  { id: "build.period", forms: ["Dec 2026"], claim: "The site was built in December 2026: the first build on 8 and 9 Dec, the second from 10 Dec", source: "BUILD_LOG.md:5, BUILD_LOG.md:363, BUILD_LOG.md:428", status: "log" },
  { id: "build.first", forms: ["8 and 9 December"], claim: "The first build, a full site with a different concept, ran on 8 and 9 December 2026; the owner reviewed it and turned the concept down on 9 December", source: "BUILD_LOG.md:5, BUILD_LOG.md:363; WEBSITE_REBUILD_PROMPT.md:7, WEBSITE_REBUILD_PROMPT.md:562", status: "log" },
  { id: "build.restart", forms: ["10 December"], claim: "The second build started on 10 December 2026, on a new main with no history", source: "BUILD_LOG.md:428, BUILD_LOG.md:431; NOTES.md, 2026-12-10 Phase 0 (v2) decisions", status: "log" },
  { id: "build.research", forms: ["13 portfolio sites"], claim: "A research agent loaded 13 explorable-world portfolios, in a desktop profile, a phone profile, with JavaScript off and with no GPU", source: "BUILD_LOG.md:675, BUILD_LOG.md:690", status: "log" },

  // Budgets, from CONSTRAINTS.md and its exceptions
  { id: "build.world-budget", forms: ["200 KB"], claim: "Scripts loaded after the page (the world's chunks, plus the posters' and the Quick menu's) have a 200 KB gzip budget, set from the Phase 3 gym spike's 162.0 KB", source: "BUILD_LOG.md:848, BUILD_LOG.md:850; CONSTRAINTS.md:36", status: "log" },
  { id: "build.inp-budget", forms: ["100 ms budget"], claim: "The INP budget is 100 ms", source: "CONSTRAINTS.md:34; WEBSITE_REBUILD_PROMPT.md:391; BUILD_LOG.md:996", status: "log" },
  { id: "build.w1", forms: ["15 KB"], claim: "Exception W1 allows the framework floor plus at most 15 KB gzip of the site's own initial JS, until Next.js 17 ships and no later than 2027-03-08; approved by Hossein on 2026-12-08", source: "BUILD_LOG.md:113; NOTES.md, Phase 2 and 3 decisions; CONSTRAINTS.md:69", status: "log" },
  { id: "build.w2", forms: ["W2"], claim: "Exception W2 records the sound's deleted test file and four removed assertions, in the owner's words, closed on 2026-12-13", source: "BUILD_LOG.md:1055; NOTES.md, 2026-12-13 Phase 4.5 review; CONSTRAINTS.md:70", status: "log" },
  { id: "build.cpu", forms: ["4x CPU"], claim: "Lab timings run with the CPU slowed 4x", source: "BUILD_LOG.md:274, BUILD_LOG.md:1057; CONSTRAINTS.md:33, CONSTRAINTS.md:34", status: "log" },

  // Results: re-measured whenever they change, form, claim and page together.
  { id: "build.tests-browser", forms: ["96 browser tests"], claim: "96 browser tests pass, under the site's Content-Security-Policy", source: "BUILD_LOG.md, Phase 5", status: "log" },
  { id: "build.tests-unit", forms: ["15 unit tests"], claim: "15 unit tests pass: 7 for the physics, 8 for the now line", source: "BUILD_LOG.md:1065; BUILD_LOG.md:852 (7 physics), BUILD_LOG.md:993 and BUILD_LOG.md:1028 (the now line); src/world/play/physics.test.ts, src/lib/now-line.test.ts", status: "log" },
  { id: "build.inp", forms: ["40 to 56 ms"], claim: "INP, the worst interaction, measured 40 to 56 ms at a 4x CPU slowdown in Phase 5's full runs (parts 4 to 7), measured alone", source: "BUILD_LOG.md, Phase 5", status: "log" },
  { id: "build.cls", forms: ["within 0.05", "18 slow first-visit tests"], claim: "CLS stays within 0.05 on all 18 throttled first visits (every sitemap page at 360 and 412 px, slow 4G and 4x CPU)", source: "BUILD_LOG.md, Phase 5; CONSTRAINTS.md, CLS", status: "log" },
  { id: "build.lighthouse", forms: ["100 in all four"], claim: "Lighthouse mobile at 360 px, median of 3: every sitemap page scores 100 in Performance, Accessibility, Best Practices and SEO (Phase 5)", source: "BUILD_LOG.md, Phase 5; .private/audits/phase5/lighthouse.json", status: "log" },
  { id: "build.later", forms: ["190.0 KB"], claim: "Scripts loaded later total 190.0 KB gzip of the 200 KB budget", source: "BUILD_LOG.md, Phase 5; CONSTRAINTS.md, World chunks", status: "log" },
  { id: "build.own-js", forms: ["11.2 KB"], claim: "The site's own initial JS is 11.2 KB gzip on top of the framework floor (check:js, our code)", source: "BUILD_LOG.md, Phase 5", status: "log" },

  // The start-up INP fix
  { id: "build.inp-click", forms: ["104 ms"], claim: "The copy button pressed just after the page loads read 104 ms INP on the first full run of Phase 4.5; eight more runs read 40 to 104 ms", source: "BUILD_LOG.md:1056", status: "log" },
  { id: "build.startup", forms: ["99 to 54 ms"], claim: "The longest start-up task fell from 99 to 54 ms at 4x CPU after the shader fixes and the two-step load", source: "BUILD_LOG.md:1059", status: "log" },

  // The first build, in the approved hindsight paragraphs (NOTES.md:127)
  { id: "build1.cls", forms: ["0.070"], claim: "In the first build, a throttled first visit at 360 px measured CLS 0.070 on the home page, before the fonts were subset", source: "BUILD_LOG.md:310, BUILD_LOG.md:311", status: "log" },
  { id: "build1.inp-parallel", forms: ["464 ms"], claim: "In the first build, INP read 464 ms while other browser tests ran in parallel at 4x CPU", source: "BUILD_LOG.md:274", status: "log" },
  { id: "build1.inp-alone", forms: ["56 to 72 ms"], claim: "In the first build, INP measured alone read 56 to 72 ms at 4x CPU", source: "BUILD_LOG.md:274", status: "log" },
];
