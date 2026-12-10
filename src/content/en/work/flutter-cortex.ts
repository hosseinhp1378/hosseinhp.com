import type { CaseStudy } from "../../types";

export const flutterCortex: CaseStudy = {
  slug: "flutter-cortex",
  name: "Flutter Cortex",
  kicker: "A knowledge base that keeps AI coding agents on the architecture",
  context: "Personal project · Framework for AI coding agents",
  period: "Dec 2025 – Mar 2026",
  role: "Sole author",
  status: "The repository isn't public yet.",
  meta: {
    title: "Flutter Cortex: a knowledge base for AI coding agents | Hossein Hosseinpour",
    description:
      "Flutter Cortex is my framework for AI coding agents on Flutter projects: 48 architecture pattern docs, 8 agent commands and a Plan, Build, Review loop.",
  },
  tldr: {
    problem: "AI coding agents write Flutter code that looks right, in a structure of their own, often with outdated APIs.",
    role: "Sole author.",
    outcome: "A knowledge base that isn't tied to one AI model, with 48 pattern docs and 8 agent commands. I built Crypto Alerts & Alarms with it.",
  },
  dig: {
    paragraphs: [
      "Without context about the project, a coding agent invents its own structure and uses whatever API it remembers, even outdated ones. Cortex gives it that context: a knowledge base that keeps agents to a layer-first architecture (code grouped by layer, not by feature).",
      "It had to work with Claude Code, Gemini and GPT agents, fit in an agent's context window (the text it can read at once), and drop into any Flutter project.",
    ],
  },
  set: {
    paragraphs: [
      "Cortex is added to a project as a git submodule (a git repository kept inside another one, pinned to a version). 48 pattern docs cover the architecture, the data layer (Riverpod, Freezed, storage, offline-first), networking, auth, UI, platform code, product features, security, accessibility and testing.",
      "The 8 agent commands are make-plan, make-prd, scaffold-feature, review-code, agentic-mode, prompt-master, seed-context and git-ops. Specs move across a task board made of files: the end of each file's name changes from _pending to _approved or _rejected, and then to _completed.",
      "Four roles split the work: a Team Lead coordinates, an Architect plans, a Builder writes the code and a Judge reviews it. Each role owns different files. To save context, an agent loads at most 2 pattern files per task, from 14 categories, depending on the mode.",
      "Reviews check the code against a set of fixed rules called the Laws of Physics. Breaking-change guards for Flutter, Dart, Riverpod and Freezed keep agents off outdated APIs, such as StateNotifier in Riverpod 3.",
    ],
  },
  spike: {
    paragraphs: [
      "On Crypto Alerts & Alarms, 16 specs planned the work, and the app's 8 agent commands mirror Cortex's.",
      "102 commits from December 2025 to March 2026, all mine.",
    ],
  },
  hindsight: {
    proposed: false,
    paragraphs: [
      "Add a license on day one. Without one, a public repo can be read but not reused.",
      "Measure it. Today the proof that agents follow the patterns is the review step. Evals (automated tests of an agent's output) would turn that into a number.",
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
  exploded: {
    layers: [
      { id: "plan", name: "Plan", detail: "make-plan and make-prd write a spec. It waits on the board as _pending." },
      { id: "approve", name: "Approve", detail: "The spec moves to _approved, or back as _rejected." },
      { id: "build", name: "Build", detail: "The Builder loads at most 2 pattern files and writes the code." },
      { id: "review", name: "Review", detail: "The Judge checks it against the Laws of Physics and the breaking-change guards." },
      { id: "done", name: "Done", detail: "The spec moves to _completed." },
    ],
    focus: "review",
    kind: "board",
    callout: "The Judge checks the code against the fixed rules.",
    caption:
      "How a spec moves through Flutter Cortex: from Plan to Approve, Build, Review and Done. The Review step is circled: the Judge checks the code against the fixed rules and the breaking-change guards.",
  },
};
