import type { Metadata } from "next";
import { PageFrame, PageSection } from "@/components/page/PageFrame";
import { colophon } from "@/content/en/pages";

export const metadata: Metadata = {
  title: colophon.meta.title,
  description: colophon.meta.description,
  alternates: { canonical: "/colophon" },
};

// The colophon: what the site is made of. Sections without content yet (sound)
// don't render.
export default function ColophonPage() {
  const { code, type, sound, design } = colophon;

  return (
    <PageFrame skipTo="colophon" skipLabel={colophon.skipLink} turn={-8}>
      <header className="page-head">
        <h1>{colophon.heading}</h1>
        <p className="lede" id="colophon" tabIndex={-1}>
          {colophon.lede}
        </p>
      </header>

      <PageSection id="code" heading={code.heading}>
        <dl className="pairs">
          {code.items.map((item) => (
            <div key={item.name}>
              <dt>{item.name}</dt>
              <dd>{item.detail}</dd>
            </div>
          ))}
        </dl>
      </PageSection>

      {type && (
        <PageSection id="type" heading={type.heading}>
          <ul className="faces">
            {type.faces.map((face) => (
              <li key={face.name}>
                <b className={`face-${face.family}`}>{face.name}</b>, {face.foundry}: {face.use}
              </li>
            ))}
          </ul>
          <p>{type.note}</p>
        </PageSection>
      )}

      {sound && (
        <PageSection id="sound" heading={sound.heading}>
          <p>{sound.text}</p>
        </PageSection>
      )}

      <PageSection id="design" heading={design.heading}>
        {design.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p>
          <a className="text-link" href={design.rules.href} rel="noopener">
            {design.rules.label}
          </a>
        </p>
      </PageSection>
    </PageFrame>
  );
}
