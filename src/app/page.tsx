import Link from "next/link";
import type { CSSProperties } from "react";
import { CopyEmail } from "@/components/CopyEmail";
import { Mark } from "@/components/Mark";
import { ProfileJsonLd } from "@/components/seo/JsonLd";
import { WORLD_FLAGS, WorldLoader } from "@/components/world/WorldLoader";
import { ExplodedList } from "@/components/work/ExplodedList";
import { getContent } from "@/content";
import type { Card, Place, PlaceId, ProjectSlug } from "@/content/types";
import { hashRedirect } from "@/lib/hash-redirect";
import { findProject, projectHref } from "@/lib/projects";

// The home page (WORLD.md): the skim bar, the intro, the world, and the
// document under it, with every place's content as plain HTML in journey order.
// The document is also the page without JavaScript, Lite mode, and what search
// engines read; the world only adds to it.

// How far each place's heading turns, with the camera (DESIGN.md, section 3).
const HEADING_TURN = { home: 12, desk: -10, gym: 0, door: -12 } as const;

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
  const barCopyLabels = { ...copyLabels, short: ui.copy };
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

  const play = world.play;
  const worldCopy = JSON.stringify({ banner: play.banner, outcomes: play.outcomes });

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: WORLD_FLAGS }} />
      <script dangerouslySetInnerHTML={{ __html: hashRedirect }} />
      <span className="snap-top" aria-hidden="true" />
      <a className="skip-link" href="#facts">
        {skimBar.skipLink}
      </a>
      <ProfileJsonLd />

      <header className="bar" id="bar">
        <div className="bar-in">
          <a className="id" href="#top-intro">
            <Mark className="mark" />
            <span className="who">
              <span className="name">{site.name}</span>
              <span className="role">{site.role}</span>
            </span>
          </a>
          <p className="headline">{site.headline}</p>
          <div className="meta">
            <p>
              {site.location} · {site.workMode}
            </p>
            <p className="avail">{skimBar.availability}</p>
          </div>
          <div className="act">
            <a className="btn btn-accent" href={`mailto:${site.email}`}>
              {skimBar.emailLabel}
              <span className="a11y-only">: {site.email}</span>
            </a>
            <CopyEmail email={site.email} labels={barCopyLabels} className="btn" />
            <a className="btn" href={cvHref}>
              {skimBar.cvLabel}
            </a>
            <a className="btn" href="#map">
              {skimBar.mapLabel}
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="intro" id="top-intro" aria-labelledby="name-heading">
          <h1 id="name-heading">{site.name}</h1>
          <p className="lede">{site.intro}</p>
          <p className="tour">{world.intro}</p>
          <p className="lite-row">
            <WorldLoader label={ui.liteMode} />
          </p>
        </section>

        <section className="world" id="world" aria-labelledby="world-heading">
          <h2 id="world-heading" className="a11y-only">
            {world.name}
          </h2>
          <div className="stage" id="stage">
            <canvas className="gl" aria-hidden="true" />
            <div className="ov">
              <div className="ovg" data-stop="2" inert>
                <div className="scoreboard live" id="scoreboard" role="group" aria-label={play.scoreboard.label}>
                  <div className="sb-side">
                    <p>
                      <b>{c.results[0].value}</b>
                      {c.results[0].label}
                    </p>
                  </div>
                  <div className="sb-main">
                    <div className="sb-cell">
                      <span className="sb-n" id="sb-aces">
                        0
                      </span>
                      <span className="sb-l">{play.scoreboard.aces}</span>
                    </div>
                    <div className="sb-cell">
                      <span className="sb-n" id="sb-digs">
                        0
                      </span>
                      <span className="sb-l">{play.scoreboard.digs}</span>
                    </div>
                  </div>
                  <div className="sb-side">
                    {c.results.slice(1).map((r) => (
                      <p key={r.label}>
                        <b>{r.value}</b>
                        {r.label}
                      </p>
                    ))}
                  </div>
                  <p className="sb-out" id="sb-out" aria-hidden="true" />
                </div>
                <button className="court-btn live" id="court" type="button" aria-label={play.serve} aria-describedby="play-touch play-keys" />
                <div className="ball-handle live" id="ball-handle" aria-hidden="true">
                  <svg viewBox="0 0 64 64" width="64" height="64">
                    <circle cx="32" cy="32" r="22" fill="#F3E8D2" stroke="#1B2333" strokeWidth="3" />
                    <path d="M12 26Q32 6 52 26" stroke="#22305A" strokeWidth="9" fill="none" />
                    <path d="M12 42Q32 24 52 42" stroke="#E9661F" strokeWidth="9" fill="none" />
                    <circle cx="32" cy="32" r="22" fill="none" stroke="#1B2333" strokeWidth="3" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="fade" />
          </div>
          <div className="track">
            {[home, desk, gym, door].map((p, i) => (
              <article
                key={p.id}
                className="place"
                id={`world-${p.id}`}
                data-stop={i}
                aria-labelledby={`world-${p.id}-heading`}
                style={{ "--yr": HEADING_TURN[p.id] } as CSSProperties}
              >
                <div className="frame" aria-hidden="true" />
                <div className="panel">
                  <div className="words">
                    <div className="head">
                      <h3 id={`world-${p.id}-heading`}>{p.heading}</h3>
                      <span className="time">{p.time}</span>
                    </div>
                    {p.paragraphs.map((t) => (
                      <p key={t}>{t}</p>
                    ))}
                    {p.id === "gym" && (
                      <>
                        <p className="hint" id="play-hint">
                          {play.hint}
                        </p>
                        <p className="hint" id="play-touch">
                          {play.touch}
                        </p>
                        <p className="hint" id="play-keys">
                          {play.keyboard}
                        </p>
                        <p className="outcome" id="outcome" role="status" aria-live="polite" />
                        <div className="result" id="result" hidden />
                      </>
                    )}
                    {p.id === "door" && (
                      <p className="links">
                        <a href={`mailto:${site.email}`}>{site.email}</a>
                        <a href={cvHref}>{skimBar.cvLabel}</a>
                        <a href={site.linkedin.href} rel="me noopener">
                          {site.linkedin.label}
                        </a>
                        <a href={site.github.href} rel="me noopener">
                          {site.github.label}
                        </a>
                      </p>
                    )}
                  </div>
                </div>
                <p className="a11y-only">{p.scene}</p>
              </article>
            ))}
          </div>
          {c.hardProblems.map((h, i) => (
            <div key={h.id} data-hard={i} hidden>
              <p className="tag">{play.hardProblems.heading}</p>
              <h4>{h.problem}</h4>
              <p>{h.fix}</p>
              <p>
                <Link href={projectHref(h.project)}>{findName(h.project)}</Link>
              </p>
            </div>
          ))}
          {c.lessons.map((l, i) => (
            <div key={l.id} data-lesson={i} hidden>
              <p className="tag">{play.lessons.heading}</p>
              <h4>{l.problem}</h4>
              <p>{l.lesson}</p>
              <p>
                <Link href={projectHref(l.project)}>{findName(l.project)}</Link>
              </p>
            </div>
          ))}
          <script type="application/json" id="world-copy" dangerouslySetInnerHTML={{ __html: worldCopy }} />
        </section>

        <div className="after">
          <div id="facts" className="doc" tabIndex={-1}>
        <section id="intro" aria-labelledby="about-heading">
          <h2 id="about-heading">{ui.about}</h2>
          <p className="headline-narrow">{site.headline}</p>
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
          </div>
        </div>
      </main>
    </>
  );
}

function findName(slug: ProjectSlug): string {
  const p = findProject(slug);
  return p.kind === "case-study" ? p.study.name : p.entry.name;
}
