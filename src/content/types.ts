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

/** A number and what it counts: a project's metric, or a headline result on the gym's scoreboard. */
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
  /** One plain line under the name: what he does, in simple English. */
  intro: string;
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
  mapLabel: string;
  skipLink: string;
}

/** A real problem from a project, and what the code does about it. */
export interface HardProblem {
  id: string;
  /** The problem, in a few words. */
  problem: string;
  project: ProjectSlug;
  /** What the code does about it, one sentence. */
  fix: string;
}

/** A problem that got through, told as a lesson. */
export interface Lesson {
  id: string;
  problem: string;
  project: ProjectSlug;
  lesson: string;
}

export interface ExplodedLayer {
  id: string;
  name: string;
  detail: string;
}

/**
 * How an app is built: its real architecture layers. In the world each view is
 * its own scene, a desk part coming apart its own way (src/world/scenes/);
 * without the world it's drawn as plates (components/work/ExplodedList.tsx).
 */
export interface ExplodedView {
  /** Top (what the user touches) to bottom (where the data ends up). */
  layers: ExplodedLayer[];
  /** The id of the layer the drawing marks. */
  focus: string;
  /** The id of the first layer off the device; the plates leave a gap before it. */
  hop?: string;
  /** "board": the layers are steps in order, so the plates are numbered. "exploded" (the default): layers. */
  kind?: "exploded" | "board";
  /** Words a scene shows that aren't layer names, by key. */
  words?: Record<string, string>;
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
  /** What I'd do differently. Proposed reflections stay flagged until the owner confirms them in his words. */
  hindsight: Prose & { proposed: boolean };
  stack: string[];
  links: Link[];
  metric: Stat;
  exploded: ExplodedView;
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
  /** How it's built, for the desk's exploded view. */
  exploded?: ExplodedView;
}

export interface Role {
  company: string;
  title: string;
  period: string;
  place: string;
  summary: string;
  highlights: string[];
}

export interface JourneyStep {
  when: string;
  where: string;
  what: string;
  detail?: string;
}

export interface Journey {
  heading: string;
  intro: string;
  steps: JourneyStep[];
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
  about: string;
  job: string;
  work: string;
  workIntro: string;
  earlier: string;
  experience: string;
  coursesNote: string;
  stack: string;
  verify: string;
  seeProject: string;
  footerColophon: string;
  footerBuilt: string;
  /** Visible label of the copy buttons (the bar, the door). */
  copy: string;
  /** Visible label of the close buttons; accessible names add ": {heading}". */
  close: string;
  /** Hidden prefix that names the letterbox plate's email link. */
  emailPrefix: string;
  /** The switch for Lite mode: the same content without the world and its play. */
  liteMode: string;
  /** The theme switch in the footer: its label, then Auto (follows the device), Light and Dark. */
  theme: string;
  themeAuto: string;
  themeLight: string;
  themeDark: string;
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
  hindsight: string;
  stack: string;
  links: string;
  drawing: string;
  skipLink: string;
  readCaseStudy: string;
}

// The world: Hossein's day (WORLD.md). Four places in journey order, each with
// its words, its props and the cards they open.

export type PlaceId = "home" | "desk" | "gym" | "door";

/** What choosing a prop opens: a project's card and exploded view, or one of the place's cards. */
export type PropOpens = { project: ProjectSlug } | { card: string };

/**
 * Something drawn in a place. Every prop is a claim (CONSTRAINTS.md floor): its
 * claim and source live in src/content/props.ts, and check-copy fails on a
 * prop without an entry there.
 */
export interface Prop {
  id: string;
  /** Its name, and its accessible name when it's a button. */
  name: string;
  opens?: PropOpens;
}

/** A short card that a prop opens. */
export interface Card {
  id: string;
  heading: string;
  paragraphs: string[];
  /** Projects listed on the card, each with its kicker and its link. */
  projects?: ProjectSlug[];
  /** Lists the courses from profile.ts. */
  courses?: boolean;
  exploded?: ExplodedView;
}

export interface Place {
  id: PlaceId;
  /** Short name on the map and in the menu. */
  name: string;
  /** The time of day its light shows. */
  time: string;
  heading: string;
  /** What the place says, in the world and at the top of its section. */
  paragraphs: string[];
  /** How to interact. Shown only in the world. */
  hint?: string;
  props: Prop[];
  cards: Card[];
  /** Text alternative for the drawn scene. */
  scene: string;
}

/** A stretch of the week, in Padova's time zone. */
export interface RhythmSlot {
  /** Days of the week, 0 = Sunday. */
  days: number[];
  /** Minutes after midnight: from is inclusive, to is exclusive. */
  from: number;
  to: number;
  place: PlaceId;
  line: string;
}

/**
 * The Quick menu (WORLD.md, "Extras"): Ctrl K or ⌘K, or its button in the
 * footer. Its places and pages use their own names; copying the email uses the
 * bar's words.
 */
export interface QuickMenuUi {
  /** The button's label and the menu's heading. */
  label: string;
  /** The shortcut as the button shows it: on a Mac, and everywhere else. */
  keysMac: string;
  keysOther: string;
  /** The search field's label and placeholder. */
  search: string;
  places: string;
  pages: string;
  actions: string;
  /** Search words for the case studies; not shown. */
  workWords: string;
  liteOn: string;
  liteOff: string;
  /** Shown when nothing matches the search. */
  empty: string;
}

/** "Where I usually am right now". */
export interface Rhythm {
  timeZone: string;
  /** Opens the line. {day} and {time} are filled in. */
  now: string;
  /** Weekday names, Sunday first. */
  days: string[];
  slots: RhythmSlot[];
  /** Every other time. */
  otherwise: { place: PlaceId; line: string };
  heading: string;
  /** The week as plain text, for readers without JavaScript. */
  week: string[];
}

/** The gym's game: the visitor serves, the libero digs. */
export interface GymPlay {
  hint: string;
  /** The court button's accessible name. */
  serve: string;
  /** How to serve by touch or mouse. */
  touch: string;
  keyboard: string;
  /** Live-region captions. {distance} is filled in. */
  outcomes: { dig: string; ace: string; net: string; short: string; outLong: string; outWide: string };
  scoreboard: { label: string; aces: string; digs: string };
  banner: string;
  hardProblems: { heading: string; intro: string };
  lessons: { heading: string; intro: string };
  results: string;
}

export interface World {
  name: string;
  intro: string;
  /** How to move through the world with keys; it shows with the world, where there's a keyboard. */
  keyboard: string;
  map: { label: string; open: string; close: string; youAreHere: string; usuallyHere: string };
  places: Place[];
  rhythm: Rhythm;
  play: GymPlay;
}
