import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/page/PageFrame";
import { ExplodedList } from "@/components/work/ExplodedList";
import { Screens } from "@/components/work/Screens";
import { getContent } from "@/content";
import { HEADING_TURN, PLACES, placeOfProject } from "@/lib/places";
import { openGraphBase, shareImage } from "@/lib/seo";

// Static export: every case study is generated at build time, nothing else.
export const dynamicParams = false;

export function generateStaticParams() {
  return getContent().caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const study = getContent().caseStudies.find((c) => c.slug === slug);
  if (!study) return {};
  const path = `/work/${slug}`;
  return {
    title: study.meta.title,
    description: study.meta.description,
    // The Markdown twin is written after the build by scripts/write-twins.mjs.
    alternates: { canonical: path, types: { "text/markdown": `${path}.md` } },
    openGraph: {
      ...openGraphBase(),
      type: "article",
      url: path,
      title: study.meta.title,
      description: study.meta.description,
      images: shareImage(`work-${slug}`, study.name, placeOfProject(study.slug)),
    },
  };
}

// The case study (brief, section 3.6): the short version first, then Dig, Set
// (with how it's built, drawn as a stack of layers), Spike and what I'd do
// differently, then the stack and the links. The page belongs to the place
// whose prop opens the project, so the mark's dot and the headings' turn
// match that place.
export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const { caseStudies, caseStudyUi: ui } = getContent();
  const study = caseStudies.find((c) => c.slug === slug);
  if (!study) notFound();
  const place = placeOfProject(study.slug);

  const sections = [
    { id: "dig", label: ui.dig, prose: study.dig },
    { id: "set", label: ui.set, prose: study.set },
    { id: "spike", label: ui.spike, prose: study.spike },
    { id: "hindsight", label: ui.hindsight, prose: study.hindsight },
    // Reflections the owner hasn't confirmed stay off the page.
  ].filter((s) => !(s.id === "hindsight" && study.hindsight.proposed));

  return (
    <PageFrame skipTo="case-content" skipLabel={ui.skipLink} at={PLACES.indexOf(place)} turn={HEADING_TURN[place]}>
      <header className="page-head">
        <h1>{study.name}</h1>
        <p className="lede">{study.kicker}</p>
        <p className="meta">
          {study.context} · {study.period} · {study.role} · {study.status}
        </p>
      </header>

      <section className="tldr" id="case-content" tabIndex={-1} aria-labelledby="tldr-heading">
        <h2 id="tldr-heading" className="tag">
          {ui.tldr}
        </h2>
        <dl>
          <div>
            <dt>{ui.problem}</dt>
            <dd>{study.tldr.problem}</dd>
          </div>
          <div>
            <dt>{ui.role}</dt>
            <dd>{study.tldr.role}</dd>
          </div>
          <div>
            <dt>{ui.outcome}</dt>
            <dd>{study.tldr.outcome}</dd>
          </div>
        </dl>
      </section>

      {sections.map((s) => (
        <section key={s.id} id={s.id} className="beat" aria-labelledby={`${s.id}-heading`}>
          <h2 id={`${s.id}-heading`}>{s.label}</h2>
          {s.prose.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {s.prose.points && (
            <ul className="points">
              {s.prose.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          )}
          {s.id === "set" && (
            <div className="built">
              <h3>{ui.drawing}</h3>
              <ExplodedList view={study.exploded} />
            </div>
          )}
          {s.id === "spike" && study.screens && <Screens screens={study.screens} />}
        </section>
      ))}

      <section id="stack" className="beat" aria-labelledby="stack-heading">
        <h2 id="stack-heading">{ui.stack}</h2>
        <ul className="chips">
          {study.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        {study.links.length > 0 && (
          <ul className="link-row" aria-label={ui.links}>
            {study.links.map((l) => (
              <li key={l.href}>
                <a className="btn" href={l.href} rel="noopener">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PageFrame>
  );
}
