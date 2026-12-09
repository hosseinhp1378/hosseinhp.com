import type { Metadata } from "next";
import { DateText, PageFrame } from "@/components/page/PageFrame";
import { getContent } from "@/content";
import { nowPage as ui } from "@/content/en/pages";

const { now: nowMeta } = getContent();

export const metadata: Metadata = {
  title: nowMeta.meta.title,
  description: nowMeta.meta.description,
  // The Markdown twin is written after the build by scripts/write-twins.mjs.
  alternates: { canonical: "/now", types: { "text/markdown": "/now.md" } },
};

// /now: what I'm working on outside the day job, dated, with the work in
// progress marked, and the roles I'm open to.
export default function NowPage() {
  const { now, site, skimBar, cv } = getContent();

  return (
    <PageFrame skipTo="now" skipLabel={ui.skipLink}>
      <header>
        <h1>{ui.heading}</h1>
        <p>
          {ui.updated} <DateText text={now.updated} />
        </p>
        <p>{now.intro}</p>
      </header>

      <ul id="now" tabIndex={-1}>
        {now.focus.map((item) => (
          <li key={item.title}>
            <h2>{item.title}</h2>
            {item.status && <p>{item.status}</p>}
            <p>{item.detail}</p>
          </li>
        ))}
      </ul>

      <section aria-labelledby="open-to-heading">
        <h2 id="open-to-heading">{ui.openTo}</h2>
        <p>{now.openTo}</p>
        <p>
          <a href={`mailto:${site.email}`}>{skimBar.emailLabel}</a> <a href={cv.pdf.href}>{skimBar.cvLabel}</a>
        </p>
      </section>
    </PageFrame>
  );
}
