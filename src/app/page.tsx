import Link from "next/link";
import { CopyEmail } from "@/components/CopyEmail";
import { ProfileJsonLd } from "@/components/seo/JsonLd";
import { ExplodedList } from "@/components/work/ExplodedList";
import { getContent } from "@/content";
import type { Card, Place, PlaceId, ProjectSlug } from "@/content/types";
import { hashRedirect } from "@/lib/hash-redirect";
import { findProject, projectHref } from "@/lib/projects";

// The document the world sits on (WORLD.md): the skim bar, then every place's
// content as plain HTML, in journey order. It's also the page without
// JavaScript, Lite mode, and what search engines read.

const DESK_WORK: ProjectSlug[] = [
  "photo-shark",
  "parts-creator",
  "inventory-genius",
  "yard-manager",
  "pricer",
  "multiplier-analysis",
];

export default function Home() {
  const c = getContent();
  const { site, skimBar, world, homeUi: ui, caseStudyUi } = c;
  const cvHref = c.cv.pdf.href;
  const copyLabels = { copy: skimBar.copyLabel, copied: skimBar.copiedLabel, failed: skimBar.copyFailedLabel };
  const place = (id: PlaceId) => world.places.find((p) => p.id === id) as Place;
  const [home, desk, gym, door] = (["home", "desk", "gym", "door"] as const).map(place);
  const [codebeex, vasetkalaRole] = c.experience;
  const vasetkala = c.entries.find((e) => e.slug === "vasetkala");

  // A project in a list: what it is, my role, one result, how it's built and where to read more.
  const projectItem = (slug: ProjectSlug) => {
    const p = findProject(slug);
    const name = p.kind === "case-study" ? p.study.name : p.entry.name;
    const kicker = p.kind === "case-study" ? p.study.kicker : p.entry.kicker;
    const meta = p.kind === "case-study" ? p.study : p.entry;
    const metric = p.kind === "case-study" ? p.study.metric : p.entry.metric;
    const exploded = p.kind === "case-study" ? p.study.exploded : p.entry.exploded;
    return (
      <li key={slug} id={p.kind === "entry" ? slug : undefined}>
        <h4>{name}</h4>
        <p>{kicker}</p>
        <p>
          {meta.context} · {meta.period} · {meta.role}
        </p>
        <p>{p.kind === "case-study" ? p.study.tldr.outcome : p.entry.summary}</p>
        {metric && (
          <p>
            <strong>{metric.value}</strong> {metric.label}
          </p>
        )}
        {exploded && (
          <>
            <h5>{caseStudyUi.drawing}</h5>
            <ExplodedList view={exploded} />
          </>
        )}
        <ul>
          {p.kind === "case-study" && (
            <li>
              <Link href={projectHref(slug)}>
                {caseStudyUi.readCaseStudy}
                <span className="a11y-only">: {name}</span>
              </Link>
            </li>
          )}
          {meta.links.map((l) => (
            <li key={l.href}>
              <a href={l.href} rel="noopener">
                {l.label}
                <span className="a11y-only">: {name}</span>
              </a>
            </li>
          ))}
        </ul>
      </li>
    );
  };

  const card = (k: Card) => (
    <section key={k.id} aria-labelledby={`${k.id}-heading`}>
      <h3 id={`${k.id}-heading`}>{k.heading}</h3>
      {k.paragraphs.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {k.courses && (
        <>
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
        </>
      )}
      {k.projects && <ul>{k.projects.map(projectItem)}</ul>}
      {k.exploded && <ExplodedList view={k.exploded} />}
    </section>
  );

  const placeIntro = (p: Place) => (
    <>
      <h2 id={`${p.id}-heading`}>{p.heading}</h2>
      {p.paragraphs.map((t) => (
        <p key={t}>{t}</p>
      ))}
    </>
  );

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: hashRedirect }} />
      <a className="skip-link" href="#facts">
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
          <a href={cvHref}>{skimBar.cvLabel}</a> <a href="#map">{skimBar.mapLabel}</a>
        </p>
      </header>

      <main id="facts" tabIndex={-1}>
        <section id="intro" aria-labelledby="about-heading">
          <p>{site.intro}</p>
          <h2 id="about-heading">{ui.about}</h2>
          {c.about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <h3>{world.rhythm.heading}</h3>
          {world.rhythm.week.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>

        <nav id="map" aria-labelledby="map-heading">
          <h2 id="map-heading">{world.name}</h2>
          <p>{world.intro}</p>
          <ol>
            {world.places.map((p) => (
              <li key={p.id}>
                <a href={`#${p.id}`}>
                  {p.name} · {p.time}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <section id="home" aria-labelledby="home-heading">
          {placeIntro(home)}
          {home.cards.map(card)}
        </section>

        <section id="desk" aria-labelledby="desk-heading">
          {placeIntro(desk)}
          <section id="experience" aria-labelledby="job-heading">
            <h3 id="job-heading">{ui.job}</h3>
            <div id="codebeex">
              <h4>
                {codebeex.title}, {codebeex.company}
              </h4>
              <p>
                {codebeex.period} · {codebeex.place}
              </p>
              <p>{codebeex.summary}</p>
              <ul>
                {codebeex.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          </section>
          <section aria-labelledby="work-heading">
            <h3 id="work-heading">{ui.work}</h3>
            <p>{ui.workIntro}</p>
            <ul>{DESK_WORK.map(projectItem)}</ul>
          </section>
          {desk.cards.map(card)}
          <section aria-labelledby="earlier-heading">
            <h3 id="earlier-heading">{ui.earlier}</h3>
            <div id="vasetkala-role">
              <h4>
                {vasetkalaRole.title}, {vasetkalaRole.company}
              </h4>
              <p>
                {vasetkalaRole.period} · {vasetkalaRole.place}
              </p>
              <p>{vasetkalaRole.summary}</p>
              <ul>
                {vasetkalaRole.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
            {vasetkala && <ul>{projectItem("vasetkala")}</ul>}
          </section>
        </section>

        <section id="gym" aria-labelledby="gym-heading">
          {placeIntro(gym)}
          <h3>{world.play.hardProblems.heading}</h3>
          <p>{world.play.hardProblems.intro}</p>
          <ul>
            {c.hardProblems.map((h) => (
              <li key={h.id}>
                <strong>{h.problem}.</strong> {h.fix} <Link href={projectHref(h.project)}>{findName(h.project)}</Link>
              </li>
            ))}
          </ul>
          <h3>{world.play.lessons.heading}</h3>
          <p>{world.play.lessons.intro}</p>
          <ul>
            {c.lessons.map((l) => (
              <li key={l.id}>
                <strong>{l.problem}.</strong> {l.lesson} <Link href={projectHref(l.project)}>{findName(l.project)}</Link>
              </li>
            ))}
          </ul>
          <h3>{world.play.results}</h3>
          <ul>
            {c.results.map((r) => (
              <li key={r.label}>
                <strong>{r.value}</strong> {r.label}
              </li>
            ))}
          </ul>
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

        <section id="door" aria-labelledby="door-heading">
          {placeIntro(door)}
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

function findName(slug: ProjectSlug): string {
  const p = findProject(slug);
  return p.kind === "case-study" ? p.study.name : p.entry.name;
}
