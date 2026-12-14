import type { CaseStudy } from "../../types";

// The meta case study, written from BUILD_LOG.md: every sentence is recorded
// there, and every number has a "log" entry in facts.ts. The four hindsight
// paragraphs are the first build's, which the owner approved in his words.
export const howIBuiltThis: CaseStudy = {
  slug: "how-i-built-this",
  name: "How I built this site with Claude Code",
  kicker: "A static site with a three.js world, built twice with Claude Code",
  context: "Personal site",
  period: "Dec 2026",
  role: "Owner, building with Claude Code",
  status: "You're reading it.",
  meta: {
    title: "How I built this site with Claude Code | Hossein Hosseinpour",
    description:
      "How I built hosseinhp.com with Claude Code, twice: a quality bar written first, a source for every number, and my review after every phase.",
  },
  tldr: {
    problem:
      "Replace my Flutter Web portfolio with a site a recruiter can skim on a phone, where every claim is true and the play never hides the content.",
    role: "I set the brief and made the call at every gate. Claude Code (Claude Opus 5.5) wrote the code, ran the checks and kept the build log.",
    outcome:
      "I turned down the first build's concept. The second build, made one place at a time and shown to me over home Wi-Fi, is this site.",
  },
  dig: {
    paragraphs: [
      "The first build, on 8 and 9 December, was a full site with a different concept. It passed its checks, and I still turned the concept down: I wanted a world made of the places where my life happens.",
      "At my request, Claude Code rewrote my brief around that world, and on 10 December we started again on an empty git history.",
    ],
  },
  set: {
    paragraphs: [
      "The quality bar came first, and the restart kept it. CONSTRAINTS.md lists the floor, the rules that are always enforced, and every budget with the command that checks it. A floor guard reads every task's changes and fails if a check is silenced or a budget loosens. Bending a rule takes a written exception, with an owner and an end date. When Claude Code tried to make the floor guard skip a placeholder row, its permission system blocked the edit, and the decision came to me.",
      "The words live in typed TypeScript files. Every number written in digits needs an entry in a fact registry that names its source, and a copy check fails on a digit without one.",
      "The work ran in phases, with a gate after each where I approved the plan, the copy, the design and a playable prototype. In the first build, I didn't play the site until it was finished. This time I tried three art directions as working prototypes, played the gym before the rest was built out, and saw each place on my phone as it landed.",
      "Agents took the parallel work: the three art directions at once, research on 13 portfolio sites built as worlds you explore, fresh-eyes fact audits, and before launch six audits side by side: anti-slop, accessibility, search, phone layouts, facts and security.",
      "The first build's ball followed a drawn path and looked fake. In the gym here, you serve at my character and the ball flies by simulation, with gravity, air drag and Magnus spin (the force that curves a spinning ball). Unit tests check that one gesture always gives the same flight. The world is drawn in three.js (a 3D library for the web), and its 200 KB budget for scripts came from measuring the gym first.",
    ],
  },
  spike: {
    paragraphs: [
      "96 browser tests and 15 unit tests pass at the end of every task, under the site's real Content-Security-Policy. INP (how fast the page answers a tap, click or key) is 40 to 56 ms at a 4x CPU slowdown, inside a 100 ms budget. Layout shift, how much the page jumps while it loads, stays within 0.05 in all 18 slow first-visit tests. On mobile, Google's Lighthouse audit gives every page 100 in all four of its categories.",
      "Scripts that load later use 190.0 KB of their 200 KB budget. On top of the framework, the site's own code loads 11.2 KB up front, where 15 KB is allowed.",
      "The copy button, pressed just after the page loads, took up to 104 ms to answer, waiting behind the world's start-up. A CPU profile showed three.js reading the log of every shader (a small program for the graphics chip) and compiling them twice. Claude Code fixed both and loaded the world in two steps, and the longest start-up task fell from 99 to 54 ms.",
      "Claude Code took the sound out because I asked: “get rid of the sound entirely!” The floor guard flagged its deleted test file and four removed assertions, as it should, and CONSTRAINTS.md records them as exception W2, in my words.",
    ],
  },
  hindsight: {
    proposed: false,
    paragraphs: [
      "Measure the way production serves. The JavaScript check first counted layout code as framework, the local server sent files uncompressed, and Lighthouse's simulated network hid a font-swap shift that a throttled first visit measured at 0.070. Each fix made a number honest.",
      "Time interactions alone. INP read 464 ms while other browser tests ran beside it at a 4x CPU slowdown, and 56 to 72 ms on its own. It now runs by itself, after the rest.",
      "Check where an agent's branch starts. Two agent worktrees began on the old site's private history. Both branches were checked before merging, and none of that history reached the new one.",
      "Guards work on the agent too. The floor guard caught an empty catch block and a skipped test, both written by Claude Code.",
    ],
  },
  stack: ["Claude Code", "Next.js", "React", "TypeScript", "three.js", "Playwright", "axe-core", "Lighthouse"],
  links: [],
  metric: {
    value: "40 to 56 ms",
    label: "slowest response to a tap, click or key, at a 4x CPU slowdown",
    project: "how-i-built-this",
  },
  exploded: {
    layers: [
      { id: "brief", name: "Brief", detail: "What the phase must deliver, and its gate, from my brief." },
      { id: "bar", name: "Bar", detail: "CONSTRAINTS.md: the floor, and every budget with its checker." },
      { id: "build", name: "Build", detail: "Claude Code writes it, one place at a time. Agents take the parallel work." },
      {
        id: "checks",
        name: "Checks",
        detail: "Types, lint, the floor guard, the copy check, unit tests, the build, the budgets, the structured data and the browser tests.",
      },
      { id: "try", name: "Try", detail: "I try it on my phone, over home Wi-Fi." },
      { id: "gate", name: "Gate", detail: "I approve it, or it goes back with my changes." },
    ],
    focus: "try",
    kind: "board",
    callout: "I try each part before the next one is built.",
    caption:
      "How each part of this site was built, from the gym on: my brief, the written bar, the build, the checks, a try on my phone, then my gate. The try step is marked: I tried each part before the next one was built.",
  },
};
