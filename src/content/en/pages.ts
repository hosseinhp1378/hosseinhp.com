import type { ColophonPage, CvPageUi, NotFoundPage, NowPageUi, PageFrameUi } from "../pages-types";

// Copy for the secondary pages: /cv, /now, /colophon and the 404 page.
// The CV and /now content comes from cv.ts, now.ts, profile.ts, entries.ts and
// the case studies; this file holds only what those pages add on top.

export const pageFrame: PageFrameUi = {
  backHome: "Home",
};

export const cvPage: CvPageUi = {
  skipLink: "Skip to the CV",
  contactLabel: "Contact",
  experience: "Experience",
  projects: "Projects",
  caseStudies: "Case studies",
  moreProjects: "More projects",
  skills: "Skills",
  languages: "Languages",
  education: "Education",
  courses: "Courses",
};

export const nowPage: NowPageUi = {
  heading: "Now",
  skipLink: "Skip to what I'm working on",
  updated: "Last updated",
  openTo: "Open to",
};

// Only what the site is made of today. Type, sound and the design direction
// join as they land.
export const colophon: ColophonPage = {
  meta: {
    title: "Colophon | Hossein Hosseinpour",
    description:
      "What hosseinhp.com is made of: Next.js 16.5.1 and React 19.3.1 as a static export, TypeScript, and Claude Code.",
  },
  heading: "Colophon",
  skipLink: "Skip to the colophon",
  lede: "Built with Claude Code (Claude Opus 5.5).",
  code: {
    heading: "Code",
    items: [
      {
        name: "Next.js 16.5.1",
        detail: "The App Router with a static export: every page is built ahead of time as plain HTML.",
      },
      {
        name: "React 19.3.1",
        detail: "Server components for the pages.",
      },
      { name: "TypeScript", detail: "In strict mode." },
    ],
  },
  design: {
    heading: "Design",
    paragraphs: [
      "While building, Claude Code follows the anti-slop rules: an MIT-licensed rule set against generic design and copy.",
    ],
    rules: { label: "github.com/miqdadbadjuber/anti-slop", href: "https://github.com/miqdadbadjuber/anti-slop" },
  },
};

export const notFound: NotFoundPage = {
  meta: {
    title: "Page not found | Hossein Hosseinpour",
    description: "There's no page at this address. The plan of the site links to every page.",
  },
  skipLink: "Skip to the site plan",
  heading: "Off the map",
  intro: "Error 404: there's no page at this address. Every page on the site is on the plan below.",
  planLabel: "Site plan",
  rooms: { home: "Home", cv: "CV", now: "Now", colophon: "Colophon" },
};
