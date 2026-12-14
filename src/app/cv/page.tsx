import type { Metadata } from "next";
import Link from "next/link";
import { DateText, PageFrame, PageSection } from "@/components/page/PageFrame";
import { getContent } from "@/content";
import { cvPage as ui, notFound } from "@/content/en/pages";
import { HEADING_TURN, PLACES } from "@/lib/places";
import { openGraphBase, shareImage } from "@/lib/seo";

const { cv: cvMeta } = getContent();

export const metadata: Metadata = {
  title: cvMeta.meta.title,
  description: cvMeta.meta.description,
  // The Markdown twin is written after the build by scripts/write-twins.mjs.
  alternates: { canonical: "/cv", types: { "text/markdown": "/cv.md" } },
  openGraph: { ...openGraphBase(), type: "website", url: "/cv", images: shareImage("cv", notFound.rooms.cv, "door") },
};

// The HTML CV: indexable, and complete without the PDF. Experience and courses
// come from profile.ts, projects from the case studies and entries.ts, and the
// rest from cv.ts. The case studies link to their pages; the shorter entries
// link to their rows on the home page. It's drawn as one sheet of paper, and
// belongs to the door, where the envelope with the CV is.
export default function CvPage() {
  const { site, skimBar, cv, experience, caseStudies, entries, certifications } = getContent();

  return (
    <PageFrame skipTo="cv" skipLabel={ui.skipLink} at={PLACES.indexOf("door")} turn={HEADING_TURN.door}>
      <article className="sheet" id="cv" tabIndex={-1} aria-labelledby="cv-name">
        <header className="sheet-head">
          <h1 id="cv-name">{site.name}</h1>
          <p className="lede">{site.role}</p>
          <ul className="contact" aria-label={ui.contactLabel}>
            <li>
              {site.location} · {site.workMode}
            </li>
            <li>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </li>
            <li>
              <a href={site.linkedin.href} rel="noopener">
                {site.linkedin.label}
              </a>
            </li>
            <li>
              <a href={site.github.href} rel="noopener">
                {site.github.label}
              </a>
            </li>
          </ul>
          <p className="avail">{skimBar.availability}</p>
          <p>{cv.summary}</p>
          <p>
            <a className="btn" href={cv.pdf.href} download type="application/pdf">
              {cv.pdf.label}
            </a>
          </p>
        </header>

        <PageSection id="experience" heading={ui.experience}>
          <ol className="entries">
            {experience.map((role) => (
              <li key={role.company}>
                <h3>{role.title}</h3>
                <p className="meta">
                  {role.company} · {role.period} · {role.place}
                </p>
                <p>{role.summary}</p>
                <ul className="points">
                  {role.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </PageSection>

        <PageSection id="projects" heading={ui.projects}>
          <h3>{ui.caseStudies}</h3>
          <ul className="rows">
            {caseStudies.map((c) => (
              <li key={c.slug}>
                <Link href={`/work/${c.slug}`}>{c.name}</Link>: {c.kicker} · {c.period}
              </li>
            ))}
          </ul>
          <h3>{ui.moreProjects}</h3>
          <ul className="rows">
            {entries.map((e) => (
              <li key={e.slug}>
                <Link href={`/#${e.slug}`}>{e.name}</Link>: {e.kicker} · {e.period}
              </li>
            ))}
          </ul>
        </PageSection>

        <PageSection id="skills" heading={ui.skills}>
          <dl className="pairs">
            {cv.skills.map((group) => (
              <div key={group.name}>
                <dt>{group.name}</dt>
                <dd>{group.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
          <p>{cv.alsoUsed}</p>
        </PageSection>

        <PageSection id="languages" heading={ui.languages}>
          <dl className="pairs">
            {cv.languages.map((l) => (
              <div key={l.name}>
                <dt>{l.name}</dt>
                <dd>{l.level}</dd>
              </div>
            ))}
          </dl>
        </PageSection>

        <PageSection id="education" heading={ui.education}>
          <ol className="entries">
            {cv.education.map((e) => (
              <li key={e.degree}>
                <h3>{e.degree}</h3>
                <p className="meta">
                  {e.school} · {e.period}
                </p>
                {e.note && <p>{e.note}</p>}
              </li>
            ))}
          </ol>
        </PageSection>

        <PageSection id="courses" heading={ui.courses}>
          <ul className="entries">
            {certifications.map((c) => (
              <li key={c.name}>
                <h3>{c.name}</h3>
                <p className="meta">
                  {c.issuer}
                  {c.issued && (
                    <>
                      {" · "}
                      <DateText text={c.issued} />
                    </>
                  )}
                </p>
                {c.verify && (
                  <a className="text-link" href={c.verify.href} rel="noopener">
                    {c.verify.label}
                    <span className="a11y-only"> {c.name}</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </PageSection>
      </article>
    </PageFrame>
  );
}
