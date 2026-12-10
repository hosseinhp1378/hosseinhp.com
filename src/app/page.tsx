import Link from "next/link";
import { CopyEmail } from "@/components/CopyEmail";
import { ProfileJsonLd } from "@/components/seo/JsonLd";
import { getContent } from "@/content";
import { hashRedirect } from "@/lib/hash-redirect";

// The document the world will sit on: the skim bar, then every section as
// plain HTML. Phase 1 puts the sections in journey order, one per place.
export default function Home() {
  const c = getContent();
  const { site, skimBar, homeUi: ui } = c;
  const cvHref = c.cv.pdf.href;
  const copyLabels = { copy: skimBar.copyLabel, copied: skimBar.copiedLabel, failed: skimBar.copyFailedLabel };

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: hashRedirect }} />
      <a className="skip-link" href="#content">
        {skimBar.skipLink}
      </a>
      <ProfileJsonLd />

      <header>
        <h1>{site.name}</h1>
        <p>{site.headline}</p>
        <p>
          {site.location} · {site.workMode}
        </p>
        <p>{skimBar.availability}</p>
        <p>
          <a href={`mailto:${site.email}`}>{site.email}</a> <CopyEmail email={site.email} labels={copyLabels} />{" "}
          <a href={cvHref}>{skimBar.cvLabel}</a>
        </p>
      </header>

      <main id="content" tabIndex={-1}>
        <section id="case-studies" aria-labelledby="case-studies-heading">
          <h2 id="case-studies-heading">{ui.caseStudies}</h2>
          <ol>
            {c.caseStudies.map((s) => (
              <li key={s.slug}>
                <Link href={`/work/${s.slug}`}>{s.name}</Link>
                <p>{s.kicker}</p>
                <p>
                  <strong>{s.metric.value}</strong> {s.metric.label}
                </p>
                {s.links.length > 0 && (
                  <ul>
                    {s.links.map((l) => (
                      <li key={l.href}>
                        <a href={l.href} rel="noopener">
                          {l.label}
                          <span className="a11y-only">: {s.name}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section id="tehran-to-padova" aria-labelledby="journey-heading">
          <h2 id="journey-heading">{c.journey.heading}</h2>
          <p>{c.journey.intro}</p>
          <ol>
            {c.journey.steps.map((s) => (
              <li key={s.when + s.what}>
                <p>
                  {s.when} · {s.where}
                </p>
                <p>{s.what}</p>
                {s.detail && <p>{s.detail}</p>}
              </li>
            ))}
          </ol>
        </section>

        <section id="about" aria-labelledby="about-heading">
          <h2 id="about-heading">{ui.about}</h2>
          {c.about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>

        <section id="projects" aria-labelledby="projects-heading">
          <h2 id="projects-heading">{ui.moreProjects}</h2>
          <p>{ui.moreProjectsIntro}</p>
          <ol>
            {c.entries.map((e) => (
              <li key={e.slug} id={e.slug}>
                <h3>{e.name}</h3>
                <p>{e.kicker}</p>
                <p>
                  {e.context} · {e.period} · {e.role}
                </p>
                <p>{e.summary}</p>
                {e.highlights.length > 0 && (
                  <ul>
                    {e.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                )}
                {e.metric && (
                  <p>
                    <strong>{e.metric.value}</strong> {e.metric.label}
                  </p>
                )}
                <ul aria-label={`${ui.stack}: ${e.name}`}>
                  {e.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                {e.links.map((l) => (
                  <p key={l.href}>
                    <a href={l.href} rel="noopener">
                      {l.label}
                      <span className="a11y-only">: {e.name}</span>
                    </a>
                  </p>
                ))}
              </li>
            ))}
          </ol>
        </section>

        <section id="experience" aria-labelledby="experience-heading">
          <h2 id="experience-heading">{ui.experience}</h2>
          <ol>
            {c.experience.map((r) => (
              <li key={r.company} id={r.company === "CodeBeeX SRL" ? "codebeex" : "vasetkala-role"}>
                <h3>{r.title}</h3>
                <p>{r.company}</p>
                <p>
                  {r.period} · {r.place}
                </p>
                <p>{r.summary}</p>
                <ul>
                  {r.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <section id="courses" aria-labelledby="courses-heading">
          <h2 id="courses-heading">{ui.courses}</h2>
          <p>{ui.coursesNote}</p>
          <ul>
            {c.certifications.map((cert) => (
              <li key={cert.name}>
                {cert.name}, {cert.issuer}
                {cert.issued ? ` · ${cert.issued}` : ""}
                {cert.verify && (
                  <>
                    {" "}
                    <a href={cert.verify.href} rel="noopener">
                      {ui.verify}
                      <span className="a11y-only">: {cert.name}</span>
                    </a>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section id="contact" aria-labelledby="contact-heading">
          <h2 id="contact-heading">{ui.contact}</h2>
          <p>{ui.contactIntro}</p>
          <ul>
            <li>
              <a href={`mailto:${site.email}`}>{skimBar.emailLabel}</a>: {site.email}
            </li>
            <li>
              <a href={cvHref}>{skimBar.cvLabel}</a>
            </li>
            <li>
              <a href={site.linkedin.href} rel="me noopener">
                {site.linkedin.label}
              </a>
            </li>
            <li>
              <a href={site.github.href} rel="me noopener">
                {site.github.label}
              </a>
            </li>
          </ul>
        </section>
      </main>
    </>
  );
}
