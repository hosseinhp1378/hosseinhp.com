import { getContent } from "@/content";
import type { CaseStudy, Entry, ProjectSlug } from "@/content/types";

export type Project = { kind: "case-study"; study: CaseStudy } | { kind: "entry"; entry: Entry };

/** A project by slug, from the case studies or the shorter entries. */
export function findProject(slug: ProjectSlug): Project {
  const { caseStudies, entries } = getContent();
  const study = caseStudies.find((c) => c.slug === slug);
  if (study) return { kind: "case-study", study };
  const entry = entries.find((e) => e.slug === slug);
  if (entry) return { kind: "entry", entry };
  throw new Error(`No case study or entry with the slug ${slug}`);
}

/** Case studies link to their page; entries to their row on the home page. */
export function projectHref(slug: ProjectSlug): string {
  return findProject(slug).kind === "case-study" ? `/work/${slug}` : `/#${slug}`;
}
