// Content model for hosseinhp.com. Every string a visitor reads lives in
// src/content/<lang>/, so another language means another folder.
// Content files import only types, which keeps them loadable by the
// scripts in scripts/ as well as by the app.

export type Lang = "en";

export type ProjectSlug =
  | "photo-shark"
  | "parts-creator"
  | "crypto-alerts"
  | "flutter-cortex"
  | "how-i-built-this"
  | "inventory-genius"
  | "yard-manager"
  | "pricer"
  | "multiplier-analysis"
  | "vasetkala";

export interface Link {
  label: string;
  href: string;
}

export interface PageMeta {
  title: string;
  description: string;
}

/** A number and what it counts, for the results list and the world's scoreboard. */
export interface Stat {
  value: string;
  label: string;
  project: ProjectSlug;
}

export interface Site {
  name: string;
  /** The LinkedIn headline, word for word (entity consistency). */
  headline: string;
  /** Short role line for titles and the skim bar. */
  role: string;
  location: string;
  workMode: string;
  email: string;
  linkedin: Link;
  github: Link;
  meta: PageMeta;
}

/** The always-visible bar: who, where, availability, email and CV. */
export interface SkimBar {
  availability: string;
  emailLabel: string;
  copyLabel: string;
  copiedLabel: string;
  copyFailedLabel: string;
  cvLabel: string;
  skipLink: string;
}

/** A real failure mode from a project, and what the code does about it. */
export interface Shot {
  id: string;
  /** What comes in, in a few words. */
  shot: string;
  project: ProjectSlug;
  /** How it was saved, one sentence. */
  save: string;
}

/** A failure that got through, told as a lesson. */
export interface Concede {
  id: string;
  shot: string;
  project: ProjectSlug;
  lesson: string;
}

export interface ReplayLayer {
  id: string;
  name: string;
  detail: string;
}

/** The exploded view: a device coming apart into its real architecture layers. */
export interface Replay {
  /** Top (what the user touches) to bottom (where the data ends up). */
  layers: ReplayLayer[];
  /** The id of the layer the drawing marks. */
  focus: string;
  /** The id of the first layer off the device; the drawing puts a network gap before it. */
  hop?: string;
  /** "exploded" (default): plates on an axis. "board": numbered steps. */
  kind?: "exploded" | "board";
  callout: string;
  /** Text alternative for the whole drawing. */
  caption: string;
}

export interface Prose {
  paragraphs: string[];
  points?: string[];
}

/** A screenshot of what shipped, served as AVIF with a WebP fallback. */
export interface Screen {
  /** Path under public/ without the extension: .avif and .webp both exist. */
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface CaseStudy {
  slug: ProjectSlug;
  name: string;
  /** One line under the name: what it is. */
  kicker: string;
  context: string;
  period: string;
  role: string;
  status: string;
  meta: PageMeta;
  tldr: { problem: string; role: string; outcome: string };
  dig: Prose;
  set: Prose;
  spike: Prose;
  /** Proposed reflections stay flagged until the owner confirms them in his words. */
  postMatch: Prose & { proposed: boolean };
  stack: string[];
  links: Link[];
  metric: Stat;
  replay: Replay;
  /** Screenshots for the Spike section: phone shots sit in a row, web shots full width. */
  screens?: { kind: "phone" | "web"; caption: string; items: Screen[] };
}

/** The shorter project entries on the home page. */
export interface Entry {
  slug: ProjectSlug;
  name: string;
  kicker: string;
  context: string;
  period: string;
  role: string;
  summary: string;
  highlights: string[];
  stack: string[];
  links: Link[];
  metric?: Stat;
}

export interface Role {
  company: string;
  title: string;
  period: string;
  place: string;
  summary: string;
  highlights: string[];
}

export interface TransferStep {
  when: string;
  where: string;
  what: string;
  detail?: string;
}

export interface Transfer {
  heading: string;
  intro: string;
  steps: TransferStep[];
  caption: string;
}

export interface Certification {
  name: string;
  issuer: string;
  issued?: string;
  verify?: Link;
}

export interface Now {
  meta: PageMeta;
  updated: string;
  intro: string;
  focus: { title: string; detail: string; status?: string }[];
  openTo: string;
}

export interface SkillGroup {
  name: string;
  items: string[];
}

export interface Cv {
  meta: PageMeta;
  summary: string;
  pdf: Link;
  skills: SkillGroup[];
  alsoUsed: string;
  languages: { name: string; level: string }[];
  education: { degree: string; school: string; period: string; note?: string }[];
}

/** Section labels on the home page. */
export interface HomeUi {
  caseStudies: string;
  transfer: string;
  about: string;
  teamSheet: string;
  teamSheetIntro: string;
  projects: string;
  experience: string;
  courses: string;
  coursesNote: string;
  contact: string;
  contactIntro: string;
  stack: string;
  verify: string;
  footerColophon: string;
  footerBuilt: string;
}

/** Labels for the case-study pages. */
export interface CaseStudyUi {
  tldr: string;
  problem: string;
  role: string;
  outcome: string;
  dig: string;
  set: string;
  spike: string;
  postMatch: string;
  stack: string;
  links: string;
  drawing: string;
  backHome: string;
  skipLink: string;
  readCaseStudy: string;
}
