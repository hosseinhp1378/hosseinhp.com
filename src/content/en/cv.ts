import type { Cv } from "../types";

// The HTML CV. Experience and projects render from profile.ts, entries.ts and
// the case studies, so this file holds only what the CV adds on top.
export const cv: Cv = {
  meta: {
    title: "CV | Hossein Hosseinpour",
    description:
      "CV of Hossein Hosseinpour, software engineer in Padova, Italy: Flutter, React Native, TypeScript, React, Next.js and agentic development with Claude Code.",
  },
  summary:
    "Software engineer with 3.5 years of experience building web and mobile applications across Flutter, TypeScript, React, Next.js and Vue.js. I specialize in apps that run inside an ERP (Odoo 16), data-heavy UIs and end-to-end product ownership, from architecture to deployment.",
  pdf: { label: "Download the CV (PDF, 1 page)", href: "/Hossein_Hosseinpour_CV.pdf" },
  skills: [
    {
      name: "Mobile",
      items: ["Flutter", "Dart", "Riverpod", "Provider", "Freezed", "Drift / SQLite", "React Native", "Kotlin", "Swift"],
    },
    {
      name: "Web",
      items: ["TypeScript", "JavaScript", "React", "Next.js", "Vue.js", "Flutter Web", "Tailwind CSS", "HTML", "CSS", "GraphQL", "REST APIs"],
    },
    {
      name: "AI engineering",
      items: ["Claude Code", "Context engineering", "Spec-driven development", "Prompt engineering", "MCP", "Python"],
    },
    {
      name: "Product and platform",
      items: ["Firebase", "FCM and APNs push", "RevenueCat", "PostHog", "OAuth 2.0 / OIDC", "JWT", "Odoo 16", "Google Play Console", "App Store Connect", "TestFlight"],
    },
    {
      name: "Practices",
      items: ["Clean Architecture", "SOLID", "Offline-first", "Unit, widget and data-layer tests", "Code review", "Mentoring", "Scrum", "i18n with RTL"],
    },
    {
      name: "Tools",
      items: ["Git", "GitHub Actions", "Fastlane", "Docker", "Figma", "Jira"],
    },
  ],
  alsoUsed:
    "Also hands-on with SwiftUI, UIKit, Angular, Node.js, PostgreSQL, MySQL/MariaDB, Redis, AWS (S3, Lambda, ECS), GitLab CI/CD, MobX, Melos and WebSockets.",
  languages: [
    { name: "English", level: "C1" },
    { name: "Italian", level: "B1" },
    { name: "Farsi", level: "Native" },
  ],
  education: [
    {
      degree: "M.Sc. Computer Engineering",
      school: "University of Padua, Italy",
      period: "2022 – Jul 2025",
      note: "Coursework: Distributed Systems.",
    },
    {
      degree: "B.Sc. Computer Engineering",
      school: "Iran University of Science and Technology",
      period: "Sep 2017 – Mar 2022",
      note: "Coursework: Machine Learning and Artificial Intelligence.",
    },
  ],
};
