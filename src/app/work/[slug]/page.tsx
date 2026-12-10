import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Screens } from "@/components/work/Screens";
import { getContent } from "@/content";
import { openGraphBase } from "@/lib/seo";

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
    },
  };
}

// Dig, Set, Spike, then the post-match notes. Until the drawing exists, the
// exploded view is its list of layers, top to bottom.
export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const { caseStudies, caseStudyUi: ui } = getContent();
  const study = caseStudies.find((c) => c.slug === slug);
  if (!study) notFound();

  const sections = [
    { id: "dig", label: ui.dig, prose: study.dig },
    { id: "set", label: ui.set, prose: study.set },
    { id: "spike", label: ui.spike, prose: study.spike },
    { id: "post-match", label: ui.postMatch, prose: study.postMatch },
    // Reflections the owner hasn't confirmed stay off the page.
  ].filter((s) => !(s.id === "post-match" && study.postMatch.proposed));

  return (
    <>
      <a className="skip-link" href="#case-content">
        {ui.skipLink}
      </a>
      <main>
        <Link href="/">{ui.backHome}</Link>
        <header>
          <h1>{study.name}</h1>
          <p>{study.kicker}</p>
          <p>
            {study.context} · {study.period} · {study.role} · {study.status}
          </p>
        </header>

        <dl id="case-content" tabIndex={-1} aria-label={ui.tldr}>
          <dt>{ui.problem}</dt>
          <dd>{study.tldr.problem}</dd>
          <dt>{ui.role}</dt>
          <dd>{study.tldr.role}</dd>
          <dt>{ui.outcome}</dt>
          <dd>{study.tldr.outcome}</dd>
        </dl>

        {sections.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-heading`}>
            <h2 id={`${s.id}-heading`}>{s.label}</h2>
            {s.prose.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {s.prose.points && (
              <ul>
                {s.prose.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
            {s.id === "set" && (
              <>
                <h3>{ui.drawing}</h3>
                <ol>
                  {study.exploded.layers.map((l) => (
                    <li key={l.id}>
                      {l.name}: {l.detail}
                    </li>
                  ))}
                </ol>
                <p>{study.exploded.callout}</p>
              </>
            )}
            {s.id === "spike" && study.screens && <Screens screens={study.screens} />}
          </section>
        ))}

        <section id="stack" aria-labelledby="stack-heading">
          <h2 id="stack-heading">{ui.stack}</h2>
          <ul>
            {study.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          {study.links.length > 0 && (
            <ul aria-label={ui.links}>
              {study.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} rel="noopener">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
