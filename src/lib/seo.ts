import { getContent } from "@/content";
import { notFound } from "@/content/en/pages";
import { seo } from "@/content/en/seo";
import type { CaseStudy, Link, PlaceId } from "@/content/types";
import { SITE_URL } from "./site-url";

export { SITE_URL };

/** Absolute URL for a site path. The home page is the bare origin, as in its canonical link. */
export function absoluteUrl(path: string): string {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

/** Every indexable page. /cv, /now and /colophon have their own routes. */
export function sitePaths(): string[] {
  return ["/", "/cv", "/now", "/colophon", ...getContent().caseStudies.map((c) => `/work/${c.slug}`)];
}

/** Every page in the sitemap with its name, in the sitemap's order: the 404 page's map and the Quick menu list them. */
export function sitePages(): { href: string; label: string }[] {
  const { rooms } = notFound;
  const names: Record<string, string> = {
    "/": rooms.home,
    "/cv": rooms.cv,
    "/now": rooms.now,
    "/colophon": rooms.colophon,
    ...Object.fromEntries(getContent().caseStudies.map((c) => [`/work/${c.slug}`, c.name])),
  };
  return sitePaths().map((href) => ({ href, label: names[href] }));
}

/**
 * Open Graph fields every page shares. Metadata merges shallowly, so a page
 * that sets openGraph replaces the layout's whole object and spreads these in.
 */
export function openGraphBase() {
  return { siteName: getContent().site.name, locale: "en_US" };
}

/**
 * A page's share image, drawn by scripts/render-og.mjs from its place's still:
 * 1200x630, described by the page's title and the place's own text alternative.
 */
export function shareImage(name: string, title: string, place: PlaceId) {
  const scene = getContent().world.places.find((p) => p.id === place)?.scene ?? "";
  return [{ url: `/og/${name}.jpg`, width: 1200, height: 630, alt: `${title}. ${scene}` }];
}

// Structured data. CONSTRAINTS.md floor: the JSON-LD states only what the page
// shows, so every value comes from the content layer, and
// scripts/check-jsonld.mjs checks the built pages against their visible text.

type JsonValue = string | JsonObject | JsonValue[];
export type JsonObject = { [key: string]: JsonValue };

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** App store hosts and the platform their listings are for. */
const STORES: Record<string, string> = { "play.google.com": "Android" };

function storeListing(links: Link[]): { href: string; os: string } | undefined {
  for (const link of links) {
    const os = STORES[new URL(link.href, SITE_URL).hostname];
    if (os) return { href: link.href, os };
  }
  return undefined;
}

/** True when `text` names `term` as a whole word or phrase, ignoring case. */
function names(text: string, term: string): boolean {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "iu").test(text);
}

/** Words the home page prints, so the home JSON-LD claims only skills it names. */
function homeText(): string {
  const { about, caseStudies, entries, experience, certifications } = getContent();
  return [
    ...about.paragraphs,
    ...caseStudies.flatMap((c) => [c.name, c.kicker]),
    ...entries.flatMap((e) => [e.kicker, e.summary]),
    ...experience.flatMap((r) => [r.summary, ...r.highlights]),
    ...certifications.map((c) => c.name),
  ].join(" ");
}

/** The site itself, for Google's site-name feature: named as the home page's h1, published by its owner. */
export function websiteJsonLd(): JsonObject {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: getContent().site.name,
    url: SITE_URL,
    publisher: { "@id": PERSON_ID },
  };
}

/** The home page: a ProfilePage about the owner, his image the home page's share image (the character at his desk). */
export function profilePageJsonLd(): JsonObject {
  const { site, cv, experience } = getContent();
  const [locality] = site.location.split(", ");
  const current = experience.find((r) => r.period.endsWith("present"));
  // The CV skills the headline names (the owner's own keywords, word for word
  // from LinkedIn) that the home page also names.
  const shown = homeText();
  const knowsAbout = cv.skills
    .flatMap((g) => g.items)
    .filter((skill) => names(site.headline, skill) && names(shown, skill));
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: SITE_URL,
    mainEntity: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: site.name,
      url: SITE_URL,
      image: absoluteUrl("/og/home.jpg"),
      jobTitle: site.role,
      description: site.meta.description,
      email: `mailto:${site.email}`,
      address: { "@type": "PostalAddress", addressLocality: locality, addressCountry: seo.countryCode },
      // School names without the country suffix, as in "University of Padua, Italy".
      alumniOf: cv.education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school.split(", ")[0] })),
      ...(current ? { worksFor: { "@type": "Organization", name: current.company } } : {}),
      knowsAbout,
      // His profiles only: an app listing identifies the app (appsJsonLd).
      sameAs: [site.linkedin.href, site.github.href],
    },
  };
}

/** The home page: each app the work links to on a store, as one the owner worked on. */
export function appsJsonLd(): JsonObject {
  const { caseStudies, entries } = getContent();
  const apps = [...caseStudies, ...entries].flatMap((p): JsonObject[] => {
    const listing = storeListing(p.links);
    if (!listing) return [];
    return [
      {
        "@type": "MobileApplication",
        name: p.name,
        description: p.kicker,
        operatingSystem: listing.os,
        url: listing.href,
        contributor: { "@id": PERSON_ID },
      },
    ];
  });
  return { "@context": "https://schema.org", "@graph": apps };
}

/** What a case study's project is, where no store listing says it's a phone app; each page says so in words. */
const KIND: Partial<Record<CaseStudy["slug"], string>> = {
  "parts-creator": "WebApplication",
  "flutter-cortex": "SoftwareSourceCode",
};

/** A case study: an Article about the project, described as an app where it links to a store. */
export function caseStudyJsonLd(study: CaseStudy): JsonObject {
  const { site } = getContent();
  const url = absoluteUrl(`/work/${study.slug}`);
  const listing = storeListing(study.links);

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: study.name,
    description: study.meta.description,
    url,
    mainEntityOfPage: url,
    image: absoluteUrl(`/og/work-${study.slug}.jpg`),
    author: { "@type": "Person", "@id": PERSON_ID, name: site.name, url: SITE_URL },
    about: listing
      ? {
          "@type": "MobileApplication",
          name: study.name,
          description: study.kicker,
          operatingSystem: listing.os,
          url: listing.href,
        }
      : study.slug === "how-i-built-this"
        ? { "@id": WEBSITE_ID }
        : { "@type": KIND[study.slug] ?? "Thing", name: study.name, description: study.kicker },
  };
}
