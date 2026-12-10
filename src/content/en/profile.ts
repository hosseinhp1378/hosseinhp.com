import type { Certification, Journey, Prose, Role } from "../types";

// The intro line (site.ts) says who I am; this says what I've done and how I
// work. The desk's MacBook card (world.ts) keeps to what's true at CodeBeeX.
export const about: Prose = {
  paragraphs: [
    "I have 3.5 years of experience building mobile and web apps, in Flutter, React Native, TypeScript, React and Next.js. Photo Shark and Inventory Genius keep working when the network drops, and Crypto Alerts & Alarms rings even on a phone short of memory.",
    "I build with Claude Code every day. Specs come first, then context: CLAUDE.md guides, path-scoped rules and pattern libraries that keep agents on the architecture. Then gates: code reviews, adversarial reviews, mutation-checked tests and release builds.",
  ],
};

export const experience: Role[] = [
  {
    company: "CodeBeeX SRL",
    title: "Mobile & Frontend Engineer",
    period: "Apr 2024 – present",
    place: "Padova",
    summary:
      "CodeBeeX builds PartsCoder, Odoo 16 modules and companion apps for Italian automotive dismantlers and used-parts recyclers. My scope is every PartsCoder mobile app and frontend: I'm sole or lead developer of most of them, and I review nearly all PRs from other contributors.",
    highlights: [
      "Android apps on Google Play: Photo Shark (lead), Inventory Genius (lead) and Yard Manager (sole developer).",
      "Web apps inside Odoo: Parts Creator (sole developer of the app), Multiplier Analysis (lead) and Pricer (sole developer).",
      "Wrote the layered project template that new Flutter apps start from, and the CLAUDE.md agent guides for Yard Manager and Pricer.",
      "Also a native and WebView hybrid app (not released yet), a Vue 3 dashboard and reviews of a Next.js storefront.",
    ],
  },
  {
    company: "VasetKala",
    title: "React Native Developer",
    period: "Sep 2021 – Aug 2022",
    place: "Remote",
    summary:
      "React Native (TypeScript) on a marketplace app for buying and selling used goods, shipped on the App Store and Google Play.",
    highlights: [
      "Migrated a class-based codebase to Hooks, cutting crash rates and bug frequency by 30%.",
      "Reworked the Redux state, improving start-up time by 20%.",
      "Shipped features that contributed to 15% growth in monthly active users.",
    ],
  },
];

export const journey: Journey = {
  heading: "From Tehran to Padova",
  intro: "Computer engineering in Tehran, then a master's degree and a job in Padova.",
  steps: [
    {
      when: "Sep 2017 – Mar 2022",
      where: "Tehran",
      what: "B.Sc. Computer Engineering, Iran University of Science and Technology",
      detail: "Coursework in machine learning and artificial intelligence.",
    },
    {
      when: "Sep 2021 – Aug 2022",
      where: "Remote",
      what: "First professional role: React Native developer at VasetKala",
    },
    {
      when: "2022 – Jul 2025",
      where: "Padova",
      what: "M.Sc. Computer Engineering, University of Padua",
      detail: "Graduated on 14 July 2025. Coursework in distributed systems.",
    },
    {
      when: "Apr 2024 – present",
      where: "Padova",
      what: "Joined CodeBeeX",
    },
  ],
  caption:
    "From Tehran, where I studied at Iran University of Science and Technology (2017 to 2022), to Padova, where I earned an M.Sc. at the University of Padua (graduated July 2025) and joined CodeBeeX in April 2024.",
};

// Course completion badges, not proctored exams: never "certified".
export const certifications: Certification[] = [
  {
    name: "Building with the Claude API",
    issuer: "Claude Academy (Anthropic)",
    issued: "1 Dec 2026",
    verify: { label: "Verify", href: "https://academy.claude.com/verify/bb7b76ca2cb48d174929874cc99635b7" },
  },
  {
    name: "Introduction to Model Context Protocol",
    issuer: "Claude Academy (Anthropic)",
    issued: "5 Dec 2026",
    verify: { label: "Verify", href: "https://academy.claude.com/verify/70a71bea78eb4d69056b619ffab351b3" },
  },
  {
    name: "JavaScript Algorithms and Data Structures",
    issuer: "freeCodeCamp",
  },
];
