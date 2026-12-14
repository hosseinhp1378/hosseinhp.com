import { getContent } from "@/content";
import { appsJsonLd, caseStudyJsonLd, profilePageJsonLd, type JsonObject, websiteJsonLd } from "@/lib/seo";

/**
 * Structured data as a JSON-LD script, rendered on the server. Escaping "<"
 * keeps a value from closing the script element (the Next.js JSON-LD guide).
 */
export function JsonLd({ data }: { data: JsonObject }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}

/** The home page: a ProfilePage about the owner, and the apps he worked on. */
export function ProfileJsonLd() {
  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={profilePageJsonLd()} />
      <JsonLd data={appsJsonLd()} />
    </>
  );
}

/** A case study: an Article, about the app where it links to a store. */
export function CaseStudyJsonLd({ slug }: { slug: string }) {
  const study = getContent().caseStudies.find((c) => c.slug === slug);
  return study ? <JsonLd data={caseStudyJsonLd(study)} /> : null;
}
