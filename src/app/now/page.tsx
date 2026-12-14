import type { Metadata } from "next";
import { DateText, PageFrame } from "@/components/page/PageFrame";
import { getContent } from "@/content";
import { nowPage as ui } from "@/content/en/pages";
import { HEADING_TURN, PLACES } from "@/lib/places";
import { openGraphBase, shareImage } from "@/lib/seo";

const { now: nowMeta } = getContent();

export const metadata: Metadata = {
  title: nowMeta.meta.title,
  description: nowMeta.meta.description,
  // The Markdown twin is written after the build by scripts/write-twins.mjs.
  alternates: { canonical: "/now", types: { "text/markdown": "/now.md" } },
  openGraph: { ...openGraphBase(), type: "website", url: "/now", images: shareImage("now", ui.heading, "home") },
};

// /now: what I'm working on outside the day job, dated, with the work in
// progress marked, and the roles I'm open to. It belongs to home, where the
// free time goes.
export default function NowPage() {
  const { now, site, skimBar, cv } = getContent();

  return (
    <PageFrame skipTo="now" skipLabel={ui.skipLink} at={PLACES.indexOf("home")} turn={HEADING_TURN.home}>
      <header className="page-head">
        <h1>{ui.heading}</h1>
        <p className="lede">{now.intro}</p>
        <p className="meta">
          {ui.updated} <DateText text={now.updated} />
        </p>
      </header>

      <ul className="now-list" id="now" tabIndex={-1}>
        {now.focus.map((item) => (
          <li key={item.title} className="block">
            <h2>{item.title}</h2>
            {item.status && <p className="status">{item.status}</p>}
            <p>{item.detail}</p>
          </li>
        ))}
      </ul>

      <section className="beat" aria-labelledby="open-to-heading">
        <h2 id="open-to-heading">{ui.openTo}</h2>
        <p>{now.openTo}</p>
        <p className="link-row">
          <a className="btn btn-accent" href={`mailto:${site.email}`}>
            {skimBar.emailLabel}
            <span className="a11y-only">: {site.email}</span>
          </a>
          <a className="btn" href={cv.pdf.href}>
            {skimBar.cvLabel}
          </a>
        </p>
      </section>
    </PageFrame>
  );
}
