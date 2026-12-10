import type { SkimBar, Site, Stat } from "../types";

export const site: Site = {
  name: "Hossein Hosseinpour",
  headline:
    "Software Engineer · Mobile & Frontend | Flutter, Dart, React Native, TypeScript, React, Next.js | Agentic AI Development & Context Engineering (Claude Code, MCP)",
  role: "Software Engineer · Mobile & Frontend",
  intro:
    "I'm a software engineer. Mobile apps and web frontends are my strongest skills, and I'm now learning AI engineering.",
  location: "Padova, Italy",
  workMode: "Remote preferred",
  email: "contact@hosseinhp.com",
  linkedin: { label: "LinkedIn", href: "https://www.linkedin.com/in/hosseinhp" },
  github: { label: "GitHub", href: "https://github.com/hosseinhp1378" },
  meta: {
    title: "Hossein Hosseinpour | Software Engineer · Mobile & Frontend (Padova, Italy)",
    description:
      "Software engineer in Padova, Italy. Offline-first Flutter apps, Next.js and React frontends, and agentic development with Claude Code.",
  },
};

export const skimBar: SkimBar = {
  availability: "Open to new roles",
  emailLabel: "Email",
  copyLabel: "Copy email address",
  copiedLabel: "Copied",
  copyFailedLabel: "Copy failed",
  cvLabel: "CV (PDF)",
  mapLabel: "Map",
  skipLink: "Skip to the facts",
};

// The three headline results, each traced in facts.ts. They sit on the gym's
// scoreboard (WORLD.md); every app's own numbers stay on its page.
export const results: Stat[] = [
  { value: "10,000+", label: "images in low-connectivity environments", project: "photo-shark" },
  { value: "−40%", label: "cataloging time", project: "parts-creator" },
  { value: "~1K", label: "monthly active users", project: "crypto-alerts" },
];
