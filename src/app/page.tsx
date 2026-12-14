import type { CSSProperties, ReactNode } from "react";
import { CopyEmail } from "@/components/CopyEmail";
import { DayDots } from "@/components/DayDots";
import { NowLineAfterNav } from "@/components/NowLineAfterNav";
import { SkimBar } from "@/components/SkimBar";
import { ProfileJsonLd } from "@/components/seo/JsonLd";
import { WorldLoader } from "@/components/world/WorldLoader";
import { ExplodedList } from "@/components/work/ExplodedList";
import { getContent } from "@/content";
import type { Card, Place, PlaceId, ProjectSlug, Prop, Stat } from "@/content/types";
import { WORLD_FLAGS } from "@/lib/flags";
import { hashRedirect } from "@/lib/hash-redirect";
import { nowData, nowLineScript } from "@/lib/now-line";
import { HEADING_TURN, PLACES } from "@/lib/places";
import { findProject, projectHref } from "@/lib/projects";

// The home page (WORLD.md): the skim bar, the intro, the world, and the
// document under it, with every place's content as plain HTML in journey order.
// The document is also the page without JavaScript, Lite mode, and what search
// engines read; the world only adds to it.
// Links that leave this page are plain anchors: a full navigation keeps it in
// the browser's back/forward cache, so Back returns to the world as it was
// (checked in Chrome) instead of building it again.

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
  const copyLabels = { copy: skimBar.copyLabel, copied: skimBar.copiedLabel, failed: skimBar.copyFailedLabel, short: ui.copy };
  const place = (id: PlaceId) => world.places.find((p) => p.id === id) as Place;
  const [home, desk, gym, door] = (["home", "desk", "gym", "door"] as const).map(place);
  const [codebeex, vasetkalaRole] = c.experience;
  const envelopeName = door.props.find((p) => p.id === "envelope")?.name ?? "";
  const vasetkala = c.entries.find((e) => e.slug === "vasetkala");

  // A project as a block: what it is, my role, one result, how it's built and
  // where to read more. A case study's layers are folded away, since its page
  // has them; an entry has no page of its own, so its layers start open. A case
  // study's outcome already states its number, so only an entry adds its metric.
  const projectItem = (slug: ProjectSlug) => {
    const p = findProject(slug);
    const name = p.kind === "case-study" ? p.study.name : p.entry.name;
    const kicker = p.kind === "case-study" ? p.study.kicker : p.entry.kicker;
    const meta = p.kind === "case-study" ? p.study : p.entry;
    const metric = p.kind === "entry" ? p.entry.metric : undefined;
    const exploded = p.kind === "case-study" ? p.study.exploded : p.entry.exploded;
    return (
      <li key={slug} id={p.kind === "entry" ? slug : undefined} className="project block">
        <h4>{name}</h4>
        <p className="kicker">{kicker}</p>
        <p className="meta">
          {meta.context} · {meta.period} · {meta.role}
        </p>
        {/* as on its page: a platform named above may not be live */}
        {p.kind === "case-study" && <p className="meta">{p.study.status}</p>}
        <p>{p.kind === "case-study" ? p.study.tldr.outcome : p.entry.summary}</p>
        {metric && (
          <p className="metric">
            <b>{metric.value}</b> {metric.label}
          </p>
        )}
        {exploded && (
          <details className="how" open={p.kind === "entry"}>
            <summary>
              {caseStudyUi.drawing}
              <span className="a11y-only">: {name}</span>
            </summary>
            <ExplodedList view={exploded} />
          </details>
        )}
        <ul className="links">
          {p.kind === "case-study" && (
            <li>
              <a className="text-link" href={projectHref(slug)}>
                {caseStudyUi.readCaseStudy}
                <span className="a11y-only">: {name}</span>
              </a>
            </li>
          )}
          {meta.links.map((l) => (
            <li key={l.href}>
              <a className="text-link" href={l.href} rel="noopener">
                {l.label}
                <span className="a11y-only">: {name}</span>
              </a>
            </li>
          ))}
        </ul>
      </li>
    );
  };

  // A result on the scoreboard's side panels, with the project it comes from.
  // The dot stays on the label's line.
  const sideResult = (r: Stat) => (
    <p key={r.label}>
      <b>{r.value}</b>
      {r.label}&nbsp;· <span className="sb-pr">{findName(r.project)}</span>
    </p>
  );

  const card = (k: Card) => (
    <section key={k.id} className="part">
      <h3 id={`${k.id}-heading`}>{k.heading}</h3>
      {k.paragraphs.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {k.courses && (
        <>
          <p className="note">{ui.coursesNote}</p>
          <ul className="rows courses">
            {c.certifications.map((cert) => (
              <li key={cert.name}>
                <b>{cert.name}</b>
                <span className="meta">
                  {cert.issuer}
                  {cert.issued ? ` · ${cert.issued}` : ""}
                </span>
                {cert.verify && (
                  <a className="text-link" href={cert.verify.href} rel="noopener">
                    {ui.verify}
                    <span className="a11y-only">: {cert.name}</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {k.projects && <ul className="projects">{k.projects.map(projectItem)}</ul>}
      {k.exploded && <ExplodedList view={k.exploded} />}
    </section>
  );

  // A card in the world: a pin at home opens it in place of the words
  // (DESIGN.md, "Home cards"). The same words are in the document below.
  const worldCard = (k: Card) => (
    <section key={k.id} className="card" id={`card-${k.id}`} hidden tabIndex={-1} aria-labelledby={`card-${k.id}-h`}>
      <div className="card-top">
        <h4 id={`card-${k.id}-h`}>{k.heading}</h4>
        <button className="btn btn-quiet close" type="button" aria-label={`${ui.close}: ${k.heading}`}>
          {ui.close}
        </button>
      </div>
      {k.paragraphs.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {k.courses && (
        <>
          <ul className="courses">
            {c.certifications.map((cert) => (
              <li key={cert.name}>
                <b>{cert.name}</b>
                <span>
                  {cert.issuer}
                  {cert.issued ? ` · ${cert.issued}` : ""}
                </span>
                {cert.verify && (
                  <a href={cert.verify.href} rel="noopener">
                    {ui.verify}
                    <span className="a11y-only">: {cert.name}</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
          <p className="note">{ui.coursesNote}</p>
        </>
      )}
      {k.projects && (
        <div className="boxes">
          {k.projects.map((slug) => {
            const name = findName(slug);
            const p = findProject(slug);
            return (
              <div key={slug} className="box">
                <b>{name}</b>
                <p>{p.kind === "case-study" ? p.study.kicker : p.entry.kicker}</p>
                <a href={projectHref(slug)}>
                  {caseStudyUi.readCaseStudy}
                  <span className="a11y-only">: {name}</span>
                </a>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );

  // A desk part's view: a project's, or the card's own (the MacBook: how I work).
  const viewOf = (prop: Prop) => {
    if (!prop.opens) return undefined;
    if ("project" in prop.opens) {
      const p = findProject(prop.opens.project);
      return p.kind === "case-study" ? p.study.exploded : p.entry.exploded;
    }
    const id = prop.opens.card;
    return desk.cards.find((k) => k.id === id)?.exploded;
  };

  // The exploded-view card (DESIGN.md, section 10): what the app is, my role,
  // one result, the point the drawing makes, how it's built, the drawing's text
  // alternative, and where to read more.
  const deskCard = (prop: Prop) => {
    const view = viewOf(prop);
    if (!prop.opens || !view) return null;
    const id = `card-x-${prop.id}`;
    let heading: string;
    let intro: ReactNode;
    let metric: Stat | undefined;
    let link: ReactNode = null;
    if ("project" in prop.opens) {
      const slug = prop.opens.project;
      const p = findProject(slug);
      const meta = p.kind === "case-study" ? p.study : p.entry;
      heading = meta.name;
      metric = meta.metric;
      intro = (
        <>
          <p>{meta.kicker}</p>
          <p className="kv">
            {meta.role} · {meta.period}
          </p>
        </>
      );
      link = (
        <p className="go">
          <a href={projectHref(slug)}>
            {p.kind === "case-study" ? caseStudyUi.readCaseStudy : ui.seeProject}
            <span className="a11y-only">: {heading}</span>
          </a>
        </p>
      );
    } else {
      const cardId = prop.opens.card;
      const k = desk.cards.find((x) => x.id === cardId);
      heading = k?.heading ?? "";
      intro = k?.paragraphs.map((t) => <p key={t}>{t}</p>);
    }
    return (
      <section key={prop.id} className="card xcard" id={id} hidden tabIndex={-1} aria-labelledby={`${id}-h`}>
        <div className="card-top">
          <h4 id={`${id}-h`}>{heading}</h4>
          <button className="btn btn-quiet close" type="button" aria-label={`${ui.close}: ${heading}`}>
            {ui.close}
          </button>
        </div>
        {intro}
        {metric && (
          <p className="metric">
            <b>{metric.value}</b> <span>{metric.label}</span>
          </p>
        )}
        <p className="callout">{view.callout}</p>
        <details className="how">
          <summary>{caseStudyUi.drawing}</summary>
          <ol className="layers">
            {view.layers.map((l) => (
              <li key={l.id} className={l.id === view.focus ? "focus" : undefined}>
                <b>{l.name}</b>
                <span>{l.detail}</span>
              </li>
            ))}
          </ol>
        </details>
        <p className="caption">{view.caption}</p>
        {link}
      </section>
    );
  };

  // A place's section opens like its panel in the world: the time of day, the
  // four dots of the day with this place's in orange (the mark's idea), and
  // the heading, turned like the camera frames the place.
  const placeIntro = (p: Place) => (
    <header className="place-head" style={{ "--yr": HEADING_TURN[p.id] } as CSSProperties}>
      <p className="when">
        <DayDots at={PLACES.indexOf(p.id)} />
        {p.time}
      </p>
      <h2 id={`${p.id}-heading`}>{p.heading}</h2>
      {p.paragraphs.map((t) => (
        <p key={t}>{t}</p>
      ))}
    </header>
  );

  const play = world.play;
  // The words the desk's scenes show: each view's layer names, its marked layer and its other words.
  const scenes = Object.fromEntries(
    desk.props.flatMap((prop) => {
      const view = viewOf(prop);
      return view ? [[prop.id, { focus: view.focus, names: Object.fromEntries(view.layers.map((l) => [l.id, l.name])), words: view.words }]] : [];
    }),
  );
  // escaped like the JSON-LD, so no string in it can end its script element
  const worldCopy = JSON.stringify({ banner: play.banner, outcomes: play.outcomes, scenes }).replace(/</g, "\\u003c");

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: WORLD_FLAGS }} />
      <script dangerouslySetInnerHTML={{ __html: hashRedirect }} />
      <span className="snap-top" aria-hidden="true" />
      <a className="skip-link" href="#facts">
        {skimBar.skipLink}
      </a>
      <ProfileJsonLd />

      <SkimBar home />

      <main>
        <section className="intro" id="top-intro" aria-labelledby="name-heading">
          <h1 id="name-heading">{site.name}</h1>
          <p className="lede">{site.intro}</p>
          {/* Filled before the first paint by the script after it; React leaves its children alone. */}
          <p className="now-line" id="now-line" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} />
          <script dangerouslySetInnerHTML={{ __html: nowLineScript(world.rhythm) }} />
          <NowLineAfterNav data={nowData(world.rhythm)} />
          <p className="tour">{world.intro}</p>
          <p className="tour keys">{world.keyboard}</p>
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
              <svg className="lines" id="lines" aria-hidden="true" />
              <div className="ovg" data-stop="0" role="group" aria-labelledby="world-home-heading" inert>
                {home.props.map(
                  (prop) =>
                    prop.opens &&
                    "card" in prop.opens && (
                      <button
                        key={prop.id}
                        className="pin live"
                        type="button"
                        data-prop={prop.id}
                        aria-controls={`card-${prop.opens.card}`}
                        aria-expanded="false"
                      >
                        {prop.name}
                      </button>
                    ),
                )}
              </div>
              <div className="ovg" data-stop="1" role="group" aria-labelledby="world-desk-heading" inert>
                {desk.props.map(
                  (prop) =>
                    prop.opens && (
                      <button
                        key={prop.id}
                        className={prop.id.startsWith("tab-") ? "pin tab live" : "pin live"}
                        type="button"
                        data-prop={prop.id}
                        aria-controls={`card-x-${prop.id}`}
                        aria-expanded="false"
                        aria-label={prop.name}
                      >
                        {"project" in prop.opens ? findName(prop.opens.project) : desk.cards.find((k) => k.id === (prop.opens as { card: string }).card)?.heading}
                      </button>
                    ),
                )}
              </div>
              <div className="xlabels" id="xlabels" aria-hidden="true" />
              <div className="ovg" data-stop="2" role="group" aria-labelledby="world-gym-heading" inert>
                <div className="scoreboard live" id="scoreboard" role="group" aria-label={play.scoreboard.label}>
                  <div className="sb-side">{sideResult(c.results[0])}</div>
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
                  <div className="sb-side">{c.results.slice(1).map(sideResult)}</div>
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
              <div className="ovg" data-stop="3" role="group" aria-labelledby="world-door-heading" inert>
                <a className="pin plate live" data-prop="letterbox" href={`mailto:${site.email}`}>
                  <span className="a11y-only">{ui.emailPrefix}</span>
                  {site.email}
                </a>
                <span className="chip live" data-anchor="under-letterbox">
                  <CopyEmail email={site.email} labels={copyLabels} className="btn" />
                </span>
                <a className="pin live" data-prop="envelope" href={cvHref} aria-label={`${envelopeName}: ${skimBar.cvLabel}`}>
                  {skimBar.cvLabel}
                </a>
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
                    {(p.id === "home" || p.id === "desk") && p.hint && <p className="hint">{p.hint}</p>}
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
                  {p.id === "home" && p.cards.map(worldCard)}
                  {p.id === "desk" && p.props.map(deskCard)}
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
                <a href={projectHref(h.project)}>{findName(h.project)}</a>
              </p>
            </div>
          ))}
          {c.lessons.map((l, i) => (
            <div key={l.id} data-lesson={i} hidden>
              <p className="tag">{play.lessons.heading}</p>
              <h4>{l.problem}</h4>
              <p>{l.lesson}</p>
              <p>
                <a href={projectHref(l.project)}>{findName(l.project)}</a>
              </p>
            </div>
          ))}
          <script type="application/json" id="world-copy" dangerouslySetInnerHTML={{ __html: worldCopy }} />
        </section>

        <div className="after">
          <div id="facts" className="doc" tabIndex={-1}>
            <section id="intro" className="doc-about" aria-labelledby="about-heading">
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

            <nav id="map" className="day-nav" aria-labelledby="map-heading">
              <h2 id="map-heading">{world.name}</h2>
              <ol>
                {world.places.map((p, i) => (
                  <li key={p.id}>
                    <a href={`#${p.id}`}>
                      <span className="n" aria-hidden="true">
                        {i + 1}
                      </span>
                      <span className="pl">{p.name}</span>
                      <span className="t">{p.time}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <section id="home" className="doc-place" aria-labelledby="home-heading">
              {placeIntro(home)}
              {home.cards.map(card)}
            </section>

            <section id="desk" className="doc-place" aria-labelledby="desk-heading">
              {placeIntro(desk)}
              <section id="experience" className="part">
                <h3 id="job-heading">{ui.job}</h3>
                <div id="codebeex" className="role">
                  <h4>
                    {codebeex.title}, {codebeex.company}
                  </h4>
                  <p className="meta">
                    {codebeex.period} · {codebeex.place}
                  </p>
                  <p>{codebeex.summary}</p>
                  <ul className="points">
                    {codebeex.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </section>
              <section className="part">
                <h3 id="work-heading">{ui.work}</h3>
                <p>{ui.workIntro}</p>
                <ul className="projects">{DESK_WORK.map(projectItem)}</ul>
              </section>
              {desk.cards.map(card)}
              <section className="part">
                <h3 id="earlier-heading">{ui.earlier}</h3>
                <div id="vasetkala-role" className="role">
                  <h4>
                    {vasetkalaRole.title}, {vasetkalaRole.company}
                  </h4>
                  <p className="meta">
                    {vasetkalaRole.period} · {vasetkalaRole.place}
                  </p>
                  <p>{vasetkalaRole.summary}</p>
                  <ul className="points">
                    {vasetkalaRole.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
                {vasetkala && <ul className="projects">{projectItem("vasetkala")}</ul>}
              </section>
            </section>

            <section id="gym" className="doc-place" aria-labelledby="gym-heading">
              {placeIntro(gym)}
              <section className="part">
                <h3 id="results-heading">{world.play.results}</h3>
                <ul className="results">
                  {c.results.map((r) => (
                    <li key={r.label} className="block">
                      <b>{r.value}</b>{" "}
                      <span>
                        {r.label} · <a href={projectHref(r.project)}>{findName(r.project)}</a>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="part">
                <h3 id="hard-heading">{world.play.hardProblems.heading}</h3>
                <p>{world.play.hardProblems.intro}</p>
                <ul className="rows problems">
                  {c.hardProblems.map((h) => (
                    <li key={h.id}>
                      <b>{h.problem}.</b> {h.fix} <a href={projectHref(h.project)}>{findName(h.project)}</a>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="part">
                <h3 id="lessons-heading">{world.play.lessons.heading}</h3>
                <p>{world.play.lessons.intro}</p>
                <ul className="rows problems">
                  {c.lessons.map((l) => (
                    <li key={l.id}>
                      <b>{l.problem}.</b> {l.lesson} <a href={projectHref(l.project)}>{findName(l.project)}</a>
                    </li>
                  ))}
                </ul>
              </section>
            </section>

            <section id="tehran-to-padova" className="doc-place" aria-labelledby="journey-heading">
              <header className="place-head">
                <h2 id="journey-heading">{c.journey.heading}</h2>
                <p>{c.journey.intro}</p>
              </header>
              <ol className="timeline">
                {c.journey.steps.map((s) => (
                  <li key={s.when + s.what}>
                    <p className="meta">
                      {s.when} · {s.where}
                    </p>
                    <p className="what">{s.what}</p>
                    {s.detail && <p>{s.detail}</p>}
                  </li>
                ))}
              </ol>
            </section>

            <section id="door" className="doc-place" aria-labelledby="door-heading">
              {placeIntro(door)}
              <ul className="link-row">
                <li>
                  <a className="btn btn-accent" href={`mailto:${site.email}`}>
                    <span className="a11y-only">{ui.emailPrefix}</span>
                    {site.email}
                  </a>
                </li>
                <li>
                  <a className="btn" href={cvHref}>
                    {skimBar.cvLabel}
                  </a>
                </li>
                <li>
                  <a className="btn" href={site.linkedin.href} rel="me noopener">
                    {site.linkedin.label}
                  </a>
                </li>
                <li>
                  <a className="btn" href={site.github.href} rel="me noopener">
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
