// Types for the copy of the secondary pages: /cv, /now, /colophon and the 404
// page. The CV and /now content itself is typed in types.ts; these types cover
// the labels those pages add, plus the colophon and the 404 copy.
// The pages import src/content/<lang>/pages.ts directly.

import type { Link, PageMeta } from "./types";

/** Labels every secondary page shares. */
export interface PageFrameUi {
  /** The link to the home page, at the top of each page. */
  backHome: string;
}

export interface CvPageUi {
  skipLink: string;
  /** Accessible name of the contact list under the name. */
  contactLabel: string;
  experience: string;
  projects: string;
  caseStudies: string;
  moreProjects: string;
  skills: string;
  languages: string;
  education: string;
  courses: string;
}

export interface NowPageUi {
  heading: string;
  skipLink: string;
  /** Precedes the date in now.updated. */
  updated: string;
  openTo: string;
}

export interface ColophonItem {
  /** What it is, with its version where it has one. */
  name: string;
  detail: string;
}

export interface Typeface {
  name: string;
  /** Which of the site's two families it is, so its name can show in its own face. */
  family: "display" | "text";
  foundry: string;
  /** What the site sets in it. */
  use: string;
}

export interface ColophonPage {
  meta: PageMeta;
  heading: string;
  skipLink: string;
  lede: string;
  code: { heading: string; items: ColophonItem[] };
  /** Arrives with the world's type, once DESIGN.md picks it. */
  type?: { heading: string; faces: Typeface[]; note: string };
  /** Arrives with the world's sound. */
  sound?: { heading: string; text: string };
  design: { heading: string; paragraphs: string[]; rules: Link };
}

export interface NotFoundPage {
  meta: PageMeta;
  skipLink: string;
  heading: string;
  intro: string;
  /** Accessible name of the list of every page. */
  planLabel: string;
  /** Names for the pages that aren't case studies; those use their own names. */
  rooms: { home: string; cv: string; now: string; colophon: string };
  /** The letter on the map's north arrow. */
  north: string;
}
