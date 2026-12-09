import type { Metadata } from "next";
import Link from "next/link";
import { DateText, PageFrame, PageSection } from "@/components/page/PageFrame";
import { getContent } from "@/content";
import { cvPage as ui } from "@/content/en/pages";

const { cv: cvMeta } = getContent();

export const metadata: Metadata = {
  title: cvMeta.meta.title,
  description: cvMeta.meta.description,
  // The Markdown twin is written after the build by scripts/write-twins.mjs.
  alternates: { canonical: "/cv", types: { "text/markdown": "/cv.md" } },
};

// The HTML CV: indexable, and complete without the PDF. Experience and courses
// come from profile.ts, projects from the case studies and entries.ts, and the
// rest from cv.ts. The case studies link to their pages; the shorter entries
// link to their rows on the home page.
export default function CvPage() {
  const { site, skimBar, cv, experience, caseStudies, entries, certifications } = getContent();

  return (
    <PageFrame skipTo="cv" skipLabel={ui.skipLink}>
      <header id="cv" tabIndex={-1}>
        <h1>{site.name}</h1>
        <p>{site.role}</p>
        <ul aria-label={ui.contactLabel}>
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
      </header>

      <p>{cv.summary}</p>
      <p>{skimBar.availability}</p>
      <p>
        <a href={cv.pdf.href} download type="application/pdf">
          {cv.pdf.label}
        </a>
      </p>

      <PageSection id="experience" heading={ui.experience}>
        <ol>
          {experience.map((role) => (
            <li key={role.company}>
              <h3>{role.title}</h3>
              <p>{role.company}</p>
              <p>
                {role.period} · {role.place}
              </p>
              <p>{role.summary}</p>
              <ul>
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
        <ul>
          {caseStudies.map((c) => (
            <li key={c.slug}>
              <Link href={`/work/${c.slug}`}>{c.name}</Link>: {c.kicker} · {c.period}
            </li>
          ))}
        </ul>
        <h3>{ui.moreProjects}</h3>
        <ul>
          {entries.map((e) => (
            <li key={e.slug}>
              <Link href={`/#${e.slug}`}>{e.name}</Link>: {e.kicker} · {e.period}
            </li>
          ))}
        </ul>
      </PageSection>

      <PageSection id="skills" heading={ui.skills}>
        <dl>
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
        <dl>
          {cv.languages.map((l) => (
            <div key={l.name}>
              <dt>{l.name}</dt>
              <dd>{l.level}</dd>
            </div>
          ))}
        </dl>
      </PageSection>

      <PageSection id="education" heading={ui.education}>
        <ol>
          {cv.education.map((e) => (
            <li key={e.degree}>
              <h3>{e.degree}</h3>
              <p>{e.school}</p>
              <p>{e.period}</p>
              {e.note && <p>{e.note}</p>}
            </li>
          ))}
        </ol>
      </PageSection>

      <PageSection id="courses" heading={ui.courses}>
        <ul>
          {certifications.map((c) => (
            <li key={c.name}>
              <h3>{c.name}</h3>
              <p>
                {c.issuer}
                {c.issued && (
                  <>
                    {" · "}
                    <DateText text={c.issued} />
                  </>
                )}
              </p>
              {c.verify && (
                <a href={c.verify.href} rel="noopener">
                  {c.verify.label}
                  <span className="a11y-only"> {c.name}</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      </PageSection>
    </PageFrame>
  );
}
