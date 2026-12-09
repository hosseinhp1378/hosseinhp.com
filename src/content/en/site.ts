import type { SkimBar, Site, Stat } from "../types";

export const site: Site = {
  name: "Hossein Hosseinpour",
  headline:
    "Software Engineer · Mobile & Frontend | Flutter, Dart, React Native, TypeScript, React, Next.js | Agentic AI Development & Context Engineering (Claude Code, MCP)",
  role: "Software Engineer · Mobile & Frontend",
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
  skipLink: "Skip to content",
};

// Results from the work, each traced in facts.ts. Phase 1 decides where the
// world shows them (the gym's scoreboard is the brief's example).
export const stats: { headline: Stat[]; sheet: Stat[] } = {
  headline: [
    { value: "10,000+", label: "images in low-connectivity environments", project: "photo-shark" },
    { value: "−40%", label: "cataloging time", project: "parts-creator" },
    { value: "~1K", label: "monthly active users", project: "crypto-alerts" },
  ],
  sheet: [
    { value: "10,000+", label: "images handled in low-connectivity environments", project: "photo-shark" },
    { value: "100%", label: "data integrity on reconnection", project: "photo-shark" },
    { value: "−40%", label: "cataloging time", project: "parts-creator" },
    { value: "~1K", label: "monthly active users on Google Play", project: "crypto-alerts" },
    { value: "~4K", label: "downloads on Google Play", project: "crypto-alerts" },
    { value: "~52 → 120 fps", label: "list scrolling on a 120 Hz phone", project: "crypto-alerts" },
    { value: "−17 MB", label: "release APK size", project: "crypto-alerts" },
    { value: "23.8%", label: "of new installs lost at an intro screen, found and cut", project: "crypto-alerts" },
    { value: "60%", label: "more reliable than the legacy solution", project: "inventory-genius" },
    { value: "−50%", label: "ramp-up time for the 2 junior developers I mentored", project: "inventory-genius" },
    { value: "14 releases", label: "in 15 months, as sole developer", project: "yard-manager" },
    { value: "7 languages", label: "including Arabic, right to left", project: "yard-manager" },
    { value: "48 patterns", label: "and 8 commands for AI coding agents", project: "flutter-cortex" },
    { value: "−30%", label: "crash rates and bug frequency", project: "vasetkala" },
    { value: "−20%", label: "app start-up time", project: "vasetkala" },
    { value: "+15%", label: "monthly active users", project: "vasetkala" },
  ],
};
