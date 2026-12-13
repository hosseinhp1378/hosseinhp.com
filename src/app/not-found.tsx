import type { Metadata } from "next";
import { PageFrame } from "@/components/page/PageFrame";
import { TacticalMap } from "@/components/page/TacticalMap";
import { getContent } from "@/content";
import { notFound as copy } from "@/content/en/pages";
import { openGraphBase, sitePages } from "@/lib/seo";

// No canonical and no og:url: this page answers every unknown address, and
// Next.js marks it noindex. Both are cleared explicitly, because the root
// layout's "./" would otherwise resolve to /_not-found, which doesn't exist.
export const metadata: Metadata = {
  title: copy.meta.title,
  description: copy.meta.description,
  alternates: { canonical: null },
  openGraph: { ...openGraphBase(), type: "website" },
};

// "You walked off the map" (WORLD.md, "Extras"): the site from above as a
// tactical map, with every page in the sitemap as a room, so the copy's "every
// page" stays true as pages are added. The export writes it to out/404.html,
// which the host serves with a real 404 status (scripts/serve-out.mjs does too).
export default function NotFound() {
  const { world } = getContent();
  return (
    <PageFrame skipTo="site-plan" skipLabel={copy.skipLink} noBack>
      <header className="page-head">
        <h1>{copy.heading}</h1>
        <p className="lede">{copy.intro}</p>
      </header>
      <TacticalMap pages={sitePages()} label={copy.planLabel} north={copy.north} you={world.map.youAreHere} />
    </PageFrame>
  );
}
