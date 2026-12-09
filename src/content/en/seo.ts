// Labels for search and AI discoverability: page names and headings in
// llms.txt and the Markdown twins (scripts/write-twins.mjs), and the country
// code in the JSON-LD address. No claims live here: every fact comes from the
// other content files. The interface sits here so the file stays self-contained.

export interface Seo {
  /** ISO 3166-1 alpha-2 code of the country in site.location. */
  countryCode: string;
  /** Page names, as llms.txt lists them. */
  pages: { home: string; cv: string; now: string; colophon: string };
  /** Section headings in llms.txt and the Markdown twins. */
  headings: {
    pages: string;
    caseStudies: string;
    contact: string;
    experience: string;
    projects: string;
    skills: string;
    languages: string;
    education: string;
    courses: string;
    openTo: string;
  };
  /** Link text for a page's Markdown twin. */
  markdown: string;
  /** Before the date on the /now twin. */
  updated: string;
}

export const seo: Seo = {
  countryCode: "IT",
  pages: { home: "Home", cv: "CV", now: "Now", colophon: "Colophon" },
  headings: {
    pages: "Pages",
    caseStudies: "Case studies",
    contact: "Contact",
    experience: "Experience",
    projects: "Projects",
    skills: "Skills",
    languages: "Languages",
    education: "Education",
    courses: "Courses completed",
    openTo: "Open to",
  },
  markdown: "Markdown",
  updated: "Updated",
};
