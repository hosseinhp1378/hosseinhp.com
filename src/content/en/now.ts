import type { Now } from "../types";

export const now: Now = {
  meta: {
    title: "Now | Hossein Hosseinpour",
    description: "What Hossein Hosseinpour is building and learning right now, and the roles he's open to.",
  },
  updated: "8 Dec 2026",
  intro: "What I'm working on and learning outside the day job.",
  focus: [
    {
      title: "Learning Claude Code, MCP and Agent Skills",
      detail:
        "In December 2026 I finished Claude Academy's courses on building with the Claude API and on the Model Context Protocol.",
    },
    {
      title: "Building an LLM alert parser",
      detail:
        "A Python and FastAPI service that uses the Claude API to turn plain-language requests into structured crypto alerts.",
      status: "In progress",
    },
    {
      title: "Building an MCP server for the parser",
      detail: "A Python MCP server that exposes the parser to agents as a tool.",
      status: "In progress",
    },
    {
      title: "Learning Python",
      detail: "In early December 2026 I finished the official Python Tutorial and Exercism's Python track.",
    },
    {
      title: "Shipping Crypto Alerts & Alarms",
      detail: "The Android app is live on Google Play. The iOS build isn't on the App Store yet.",
    },
  ],
  openTo:
    "Software engineering roles in mobile (Flutter), frontend (TypeScript, React, Next.js) or AI engineering. Remote preferred; hybrid around Padova works too.",
};
