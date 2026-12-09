import type { CaseStudy } from "../../types";

export const flutterCortex: CaseStudy = {
  slug: "flutter-cortex",
  name: "Flutter Cortex",
  kicker: "A playbook that keeps AI coding agents on the architecture",
  context: "Personal project · Framework for AI coding agents",
  period: "Dec 2025 – Mar 2026",
  role: "Sole author",
  status: "The repository isn't public yet.",
  meta: {
    title: "Flutter Cortex: a playbook for AI coding agents | Hossein Hosseinpour",
    description:
      "Flutter Cortex is my framework for AI coding agents on Flutter projects: 48 architecture pattern docs, 8 agent commands and a Plan, Build, Review loop.",
  },
  tldr: {
    problem: "Coding agents write plausible Flutter in their own structure, often against deprecated APIs.",
    role: "Sole author.",
    outcome: "A model-agnostic playbook with 48 pattern docs and 8 agent commands. I built Crypto Alerts & Alarms with it.",
  },
  dig: {
    paragraphs: [
      "Without project context, a coding agent invents its own structure and reaches for whatever API it remembers, deprecated or not. Cortex is that context: a knowledge base that holds agents to a layer-first architecture.",
      "It had to work with Claude Code, Gemini and GPT agents, fit in a context window, and drop into any Flutter project.",
    ],
  },
  set: {
    paragraphs: [
      "Cortex ships as a git submodule. 48 pattern docs cover the architecture, the data layer (Riverpod, Freezed, storage, offline-first), networking, auth, UI, platform code, product features, security, accessibility and testing.",
      "The 8 agent commands are make-plan, make-prd, scaffold-feature, review-code, agentic-mode, prompt-master, seed-context and git-ops. Specs move across a file-system task board by filename suffix, from _pending to _approved or _rejected, and on to _completed.",
      "A Team Lead coordinates, an Architect plans, a Builder writes the code and a Judge reviews it, and each role owns different files. A context budget loads at most 2 pattern files per task, from 14 categories, depending on the mode.",
      "Review sessions enforce a constitution called the Laws of Physics, and breaking-change guards for Flutter, Dart, Riverpod and Freezed keep agents off deprecated APIs, such as StateNotifier in Riverpod 3.",
    ],
  },
  spike: {
    paragraphs: [
      "On Crypto Alerts & Alarms, 16 specs planned the work, and the app's 8 agent commands mirror Cortex's.",
      "102 commits from December 2025 to March 2026, all mine.",
    ],
  },
  postMatch: {
    proposed: false,
    paragraphs: [
      "Add a license on day one. Without one, a public repo can be read but not reused.",
      "Measure it. Today the proof that agents follow the patterns is the review step. Evals would turn that into a number.",
    ],
  },
  stack: [
    "Claude Code",
    "Context engineering",
    "Spec-driven development",
    "Agent commands",
    "Flutter",
    "Riverpod",
    "Freezed",
  ],
  links: [],
  metric: { value: "48 patterns", label: "for AI coding agents", project: "flutter-cortex" },
  replay: {
    layers: [
      { id: "plan", name: "Plan", detail: "make-plan and make-prd write a spec. It waits on the board as _pending." },
      { id: "approve", name: "Approve", detail: "The spec moves to _approved, or back as _rejected." },
      { id: "build", name: "Build", detail: "The Builder loads at most 2 pattern files and writes the code." },
      { id: "review", name: "Review", detail: "The Judge checks it against the Laws of Physics and the breaking-change guards." },
      { id: "done", name: "Done", detail: "The spec moves to _completed." },
    ],
    focus: "review",
    kind: "board",
    callout: "The Judge reviews the code against the constitution.",
    caption:
      "Tactics board for Flutter Cortex: a spec moves from Plan to Approve, Build, Review and Done. The Review step is circled: the Judge checks the code against the constitution and the breaking-change guards.",
  },
};
