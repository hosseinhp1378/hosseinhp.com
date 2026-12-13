import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/page/PageFrame";
import { getContent } from "@/content";
import { notFound as copy } from "@/content/en/pages";
import { openGraphBase, sitePaths } from "@/lib/seo";

// No canonical and no og:url: this page answers every unknown address, and
// Next.js marks it noindex. Both are cleared explicitly, because the root
// layout's "./" would otherwise resolve to /_not-found, which doesn't exist.
export const metadata: Metadata = {
  title: copy.meta.title,
  description: copy.meta.description,
  alternates: { canonical: null },
  openGraph: { ...openGraphBase(), type: "website" },
};

// The 404 page links every page in the sitemap, so the copy's "every page"
// stays true as pages are added. The export writes it to out/404.html, which
// the host serves with a real 404 status (scripts/serve-out.mjs does too).
export default function NotFound() {
  const { caseStudies } = getContent();
  const names: Record<string, string> = {
    "/": copy.rooms.home,
    "/cv": copy.rooms.cv,
    "/now": copy.rooms.now,
    "/colophon": copy.rooms.colophon,
    ...Object.fromEntries(caseStudies.map((c) => [`/work/${c.slug}`, c.name])),
  };

  return (
    <PageFrame skipTo="site-plan" skipLabel={copy.skipLink} noBack>
      <header className="page-head">
        <h1>{copy.heading}</h1>
        <p className="lede">{copy.intro}</p>
      </header>
      <nav id="site-plan" className="plan" aria-label={copy.planLabel} tabIndex={-1}>
        <ul>
          {sitePaths().map((path) => (
            <li key={path}>
              <Link href={path}>{names[path]}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </PageFrame>
  );
}
